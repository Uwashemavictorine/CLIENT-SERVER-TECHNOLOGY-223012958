import jwt
import requests
from django.conf import settings
from django.db import connection
from rest_framework import authentication, exceptions

from .user import AuthUser


class SupabaseAuthentication(authentication.BaseAuthentication):
    """
    Verifies a Supabase access token sent as: Authorization: Bearer <token>
    Then loads the user's role from the public.profiles table.

    Verification strategy:
    - If SUPABASE_JWT_SECRET is set: verify HS256 JWT locally (fast, simple).
    - Otherwise: call Supabase /auth/v1/user with the token (works with newer key setups).
    """

    def authenticate(self, request):
        auth = authentication.get_authorization_header(request).decode('utf-8')
        if not auth:
            return None
        parts = auth.split()
        if len(parts) != 2 or parts[0].lower() != 'bearer':
            return None
        token = parts[1]

        payload = self._verify_token(token)
        user_id = payload.get('sub')
        email = payload.get('email')
        if not user_id:
            raise exceptions.AuthenticationFailed('Invalid token: missing subject')

        role, full_name = self._get_profile(user_id, payload)
        return (AuthUser(id=user_id, email=email, role=role, full_name=full_name), token)

    def _verify_token(self, token: str) -> dict:
        secret = getattr(settings, 'SUPABASE_JWT_SECRET', '')
        url = getattr(settings, 'SUPABASE_URL', '').rstrip('/')
        anon = getattr(settings, 'SUPABASE_ANON_KEY', '')

        if secret:
            try:
                # Supabase JWTs are signed with the project's JWT secret (HS256).
                return jwt.decode(
                    token,
                    secret,
                    algorithms=['HS256'],
                    options={'verify_aud': False},
                )
            except jwt.ExpiredSignatureError:
                raise exceptions.AuthenticationFailed('Token expired')
            except jwt.InvalidTokenError as e:
                raise exceptions.AuthenticationFailed(f'Invalid token: {e}')

        # Fallback: ask Supabase Auth who this token belongs to.
        if not url or not anon:
            raise exceptions.AuthenticationFailed(
                'Server auth not configured. Set SUPABASE_JWT_SECRET or SUPABASE_URL+SUPABASE_ANON_KEY.'
            )
        try:
            resp = requests.get(
                f'{url}/auth/v1/user',
                headers={'Authorization': f'Bearer {token}', 'apikey': anon},
                timeout=10,
            )
        except requests.RequestException:
            raise exceptions.AuthenticationFailed('Could not reach Supabase Auth')
        if resp.status_code != 200:
            raise exceptions.AuthenticationFailed('Invalid or expired token')
        data = resp.json()
        # Normalize to JWT-like payload shape
        return {
            'sub': data.get('id'),
            'email': data.get('email'),
            'user_metadata': data.get('user_metadata') or {},
        }

    def _get_profile(self, user_id: str, payload: dict):
        # Ensure a profile row exists (in case trigger wasn't installed).
        meta = payload.get('user_metadata') or {}
        default_role = meta.get('role') if meta.get('role') in ('fan', 'gate_staff') else 'fan'
        default_name = meta.get('full_name') or ''
        with connection.cursor() as cur:
            cur.execute(
                """
                insert into public.profiles (id, full_name, role)
                values (%s, %s, %s)
                on conflict (id) do nothing
                """,
                [user_id, default_name, default_role],
            )
            cur.execute("select role, coalesce(full_name,'') from public.profiles where id = %s", [user_id])
            row = cur.fetchone()
        if not row:
            return default_role, default_name
        return row[0], row[1]

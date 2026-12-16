import json
from django.db import connection, IntegrityError, transaction
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from .db import dictfetchall, dictfetchone
from .permissions import IsFan, IsGateStaff


def bad_request(message, details=None):
    payload = {'error': message}
    if details is not None:
        payload['details'] = details
    return Response(payload, status=status.HTTP_400_BAD_REQUEST)


def not_found(message='Not found'):
    return Response({'error': message}, status=status.HTTP_404_NOT_FOUND)


def parse_json(request):
    """
    Use DRF-parsed data. (DRF returns 400 automatically for malformed JSON.)
    """
    data = request.data
    if data is None:
        return {}
    if isinstance(data, dict):
        return data
    # QueryDict or other mapping-like
    try:
        return dict(data)
    except Exception:
        return None


@api_view(['GET'])
@permission_classes([AllowAny])
def health(request):
    return Response({'ok': True})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    u = request.user
    return Response({'id': u.id, 'email': u.email, 'role': u.role, 'full_name': u.full_name})


# -------------------- MATCHES --------------------

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def matches_list_create(request):
    if request.method == 'GET':
        with connection.cursor() as cur:
            cur.execute(
                """
                select id, title, match_date, created_at
                from public.matches
                order by match_date asc
                """
            )
            return Response(dictfetchall(cur))

    # POST
    if request.user.role != 'gate_staff':
        return Response({'error': 'Gate staff role required.'}, status=403)
    data = parse_json(request)
    if data is None:
        return bad_request('Invalid JSON body')
    title = (data.get('title') or '').strip()
    match_date = data.get('match_date')
    if not title:
        return bad_request('title is required')
    if not match_date:
        return bad_request('match_date is required (ISO datetime)')
    try:
        with connection.cursor() as cur:
            cur.execute(
                """
                insert into public.matches (title, match_date)
                values (%s, %s)
                returning id, title, match_date, created_at
                """,
                [title, match_date],
            )
            row = dictfetchone(cur)
        return Response(row, status=status.HTTP_201_CREATED)
    except Exception as e:
        return bad_request('Could not create match', str(e))


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def match_detail(request, pk: int):
    if request.method == 'GET':
        with connection.cursor() as cur:
            cur.execute(
                "select id, title, match_date, created_at from public.matches where id = %s",
                [pk],
            )
            row = dictfetchone(cur)
        if not row:
            return not_found('Match not found')
        return Response(row)

    if request.user.role != 'gate_staff':
        return Response({'error': 'Gate staff role required.'}, status=403)

    if request.method == 'DELETE':
        with connection.cursor() as cur:
            cur.execute("delete from public.matches where id = %s returning id", [pk])
            row = cur.fetchone()
        if not row:
            return not_found('Match not found')
        return Response(status=status.HTTP_204_NO_CONTENT)

    # PATCH
    data = parse_json(request)
    if data is None:
        return bad_request('Invalid JSON body')
    fields = []
    values = []
    if 'title' in data:
        title = (data.get('title') or '').strip()
        if not title:
            return bad_request('title cannot be empty')
        fields.append('title = %s')
        values.append(title)
    if 'match_date' in data:
        if not data.get('match_date'):
            return bad_request('match_date cannot be empty')
        fields.append('match_date = %s')
        values.append(data.get('match_date'))
    if not fields:
        return bad_request('No fields to update')
    values.append(pk)
    with connection.cursor() as cur:
        cur.execute(
            f"update public.matches set {', '.join(fields)} where id = %s returning id, title, match_date, created_at",
            values,
        )
        row = dictfetchone(cur)
    if not row:
        return not_found('Match not found')
    return Response(row)


# -------------------- SEATS --------------------

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def seats_list_create(request):
    if request.method == 'GET':
        section = request.query_params.get('section')
        match_id = request.query_params.get('match_id')
        with connection.cursor() as cur:
            if match_id:
                # include sold flag for a specific match
                cur.execute(
                    """
                    select s.id, s.section, s.row_no, s.number,
                           exists(
                             select 1 from public.tickets t
                             where t.seat_id = s.id and t.match_id = %s
                           ) as is_sold
                    from public.seats s
                    where (%s is null or s.section = %s)
                    order by s.section, s.row_no, s.number
                    """,
                    [match_id, section, section],
                )
            else:
                cur.execute(
                    """
                    select id, section, row_no, number
                    from public.seats
                    where (%s is null or section = %s)
                    order by section, row_no, number
                    """,
                    [section, section],
                )
            return Response(dictfetchall(cur))

    # POST
    if request.user.role != 'gate_staff':
        return Response({'error': 'Gate staff role required.'}, status=403)
    data = parse_json(request)
    if data is None:
        return bad_request('Invalid JSON body')
    section = (data.get('section') or '').strip().upper()
    row_no = data.get('row_no')
    number = data.get('number')
    if not section:
        return bad_request('section is required')
    try:
        row_no = int(row_no)
        number = int(number)
    except Exception:
        return bad_request('row_no and number must be integers')
    if row_no <= 0 or number <= 0:
        return bad_request('row_no and number must be positive')
    try:
        with connection.cursor() as cur:
            cur.execute(
                """
                insert into public.seats (section, row_no, number)
                values (%s, %s, %s)
                returning id, section, row_no, number
                """,
                [section, row_no, number],
            )
            row = dictfetchone(cur)
        return Response(row, status=status.HTTP_201_CREATED)
    except IntegrityError:
        return bad_request('Seat already exists (section, row, number must be unique)')
    except Exception as e:
        return bad_request('Could not create seat', str(e))


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def seat_detail(request, pk: int):
    if request.method == 'GET':
        with connection.cursor() as cur:
            cur.execute("select id, section, row_no, number from public.seats where id = %s", [pk])
            row = dictfetchone(cur)
        if not row:
            return not_found('Seat not found')
        return Response(row)

    if request.user.role != 'gate_staff':
        return Response({'error': 'Gate staff role required.'}, status=403)
    try:
        with connection.cursor() as cur:
            cur.execute("delete from public.seats where id = %s returning id", [pk])
            row = cur.fetchone()
        if not row:
            return not_found('Seat not found')
        return Response(status=status.HTTP_204_NO_CONTENT)
    except IntegrityError:
        return bad_request('Cannot delete a seat that already has tickets')


# -------------------- TICKETS --------------------

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def tickets_list_create(request):
    if request.method == 'GET':
        match_id = request.query_params.get('match_id')
        with connection.cursor() as cur:
            if request.user.role == 'gate_staff':
                cur.execute(
                    """
                    select t.id, t.match_id, m.title as match_title, m.match_date,
                           t.seat_id, s.section, s.row_no, s.number,
                           t.fan_id, p.full_name as fan_name,
                           t.qr_code, t.scanned_at, t.created_at
                    from public.tickets t
                    join public.matches m on m.id = t.match_id
                    join public.seats s on s.id = t.seat_id
                    join public.profiles p on p.id = t.fan_id
                    where (%s is null or t.match_id = %s)
                    order by t.created_at desc
                    """,
                    [match_id, match_id],
                )
            else:
                # fan sees only own tickets
                cur.execute(
                    """
                    select t.id, t.match_id, m.title as match_title, m.match_date,
                           t.seat_id, s.section, s.row_no, s.number,
                           t.qr_code, t.scanned_at, t.created_at
                    from public.tickets t
                    join public.matches m on m.id = t.match_id
                    join public.seats s on s.id = t.seat_id
                    where t.fan_id = %s and (%s is null or t.match_id = %s)
                    order by t.created_at desc
                    """,
                    [request.user.id, match_id, match_id],
                )
            return Response(dictfetchall(cur))

    # POST - fan buys a ticket
    if request.user.role != 'fan':
        return Response({'error': 'Only fans can buy tickets.'}, status=403)
    data = parse_json(request)
    if data is None:
        return bad_request('Invalid JSON body')
    match_id = data.get('match_id')
    seat_id = data.get('seat_id')
    try:
        match_id = int(match_id)
        seat_id = int(seat_id)
    except Exception:
        return bad_request('match_id and seat_id must be integers')

    try:
        with transaction.atomic():
            with connection.cursor() as cur:
                # lock match & seat rows to avoid race conditions
                cur.execute("select id from public.matches where id = %s for update", [match_id])
                if not cur.fetchone():
                    return not_found('Match not found')
                cur.execute("select id from public.seats where id = %s for update", [seat_id])
                if not cur.fetchone():
                    return not_found('Seat not found')

                # Rule: a fan can buy at most 4 tickets per match
                cur.execute(
                    "select count(*) from public.tickets where match_id = %s and fan_id = %s",
                    [match_id, request.user.id],
                )
                count = cur.fetchone()[0]
                if count >= 4:
                    return bad_request('Purchase limit reached: a fan can buy at most 4 tickets per match')

                # Rule: a seat is sold once per match
                cur.execute(
                    "select id from public.tickets where match_id = %s and seat_id = %s",
                    [match_id, seat_id],
                )
                if cur.fetchone():
                    return bad_request('This seat is already sold for this match')

                cur.execute(
                    """
                    insert into public.tickets (match_id, seat_id, fan_id)
                    values (%s, %s, %s)
                    returning id, match_id, seat_id, fan_id, qr_code, scanned_at, created_at
                    """,
                    [match_id, seat_id, request.user.id],
                )
                row = dictfetchone(cur)
        return Response(row, status=status.HTTP_201_CREATED)
    except IntegrityError as e:
        # covers unique constraint race
        msg = str(e)
        if 'tickets_match_seat_unique' in msg or 'unique' in msg.lower():
            return bad_request('This seat is already sold for this match')
        return bad_request('Could not create ticket', msg)
    except Exception as e:
        return bad_request('Could not create ticket', str(e))


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ticket_detail(request, pk: int):
    with connection.cursor() as cur:
        cur.execute(
            """
            select t.id, t.match_id, m.title as match_title, m.match_date,
                   t.seat_id, s.section, s.row_no, s.number,
                   t.fan_id, p.full_name as fan_name,
                   t.qr_code, t.scanned_at, t.scanned_by, t.created_at
            from public.tickets t
            join public.matches m on m.id = t.match_id
            join public.seats s on s.id = t.seat_id
            join public.profiles p on p.id = t.fan_id
            where t.id = %s
            """,
            [pk],
        )
        row = dictfetchone(cur)
    if not row:
        return not_found('Ticket not found')
    # fans can only see their own ticket
    if request.user.role != 'gate_staff' and str(row['fan_id']) != str(request.user.id):
        return Response({'error': 'Not allowed'}, status=403)
    return Response(row)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def scan_ticket(request):
    # Gate scans a QR code
    if request.user.role != 'gate_staff':
        return Response({'error': 'Gate staff role required.'}, status=403)
    data = parse_json(request)
    if data is None:
        return bad_request('Invalid JSON body')
    qr_code = (data.get('qr_code') or '').strip()
    if not qr_code:
        return bad_request('qr_code is required')
    with transaction.atomic():
        with connection.cursor() as cur:
            cur.execute(
                """
                select t.id, t.scanned_at, m.title as match_title, s.section, s.row_no, s.number
                from public.tickets t
                join public.matches m on m.id = t.match_id
                join public.seats s on s.id = t.seat_id
                where t.qr_code = %s
                for update
                """,
                [qr_code],
            )
            row = dictfetchone(cur)
            if not row:
                return not_found('Ticket not found for this QR code')
            if row['scanned_at'] is not None:
                return bad_request('Ticket already scanned', {
                    'ticket_id': row['id'],
                    'scanned_at': row['scanned_at'].isoformat() if row['scanned_at'] else None,
                })
            cur.execute(
                """
                update public.tickets
                set scanned_at = now(), scanned_by = %s
                where id = %s
                returning id, scanned_at
                """,
                [request.user.id, row['id']],
            )
            updated = dictfetchone(cur)
    return Response({
        'ok': True,
        'message': 'Ticket valid. Entry allowed.',
        'ticket_id': updated['id'],
        'scanned_at': updated['scanned_at'],
        'match_title': row['match_title'],
        'seat': {'section': row['section'], 'row_no': row['row_no'], 'number': row['number']},
    })


# -------------------- ANALYTICS --------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def sales_per_section(request):
    match_id = request.query_params.get('match_id')
    with connection.cursor() as cur:
        cur.execute(
            """
            select s.section,
                   count(t.id)::int as tickets_sold,
                   count(s.id)::int as total_seats,
                   (count(s.id) - count(t.id))::int as seats_available
            from public.seats s
            left join public.tickets t
              on t.seat_id = s.id
             and (%s is null or t.match_id = %s)
            group by s.section
            order by s.section
            """,
            [match_id, match_id],
        )
        rows = dictfetchall(cur)
    return Response({
        'match_id': int(match_id) if match_id else None,
        'sections': rows,
    })

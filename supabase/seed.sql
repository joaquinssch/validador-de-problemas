-- ============================================================
--  Datos demo para el Validador de Problemas.
--
--  REQUISITO: primero inicia sesión al menos una vez en la app
--  (magic link) para que exista tu usuario en auth.users.
--  Este script asocia los datos al PRIMER usuario registrado.
--
--  Ejecútalo en el SQL Editor de Supabase DESPUÉS de 0001_init.sql.
-- ============================================================

do $$
declare
  uid uuid;
  p_validado uuid;
  p_validando uuid;
  iv uuid;
begin
  select id into uid from auth.users order by created_at limit 1;
  if uid is null then
    raise exception 'No hay usuarios. Inicia sesión en la app primero.';
  end if;

  -- ---- Problema 1: en backlog ----
  insert into public.problems
    (user_id, title, description, segment, source, assumed_freq, assumed_pain, status)
  values
    (uid,
     'Los freelancers pierden tiempo persiguiendo pagos atrasados',
     'Cada fin de mes deben recordar manualmente a los clientes que paguen.',
     'freelancers de servicios', 'idea', 4, 4, 'backlog');

  -- ---- Problema 2: validando, con evidencia (score alto) ----
  insert into public.problems
    (user_id, title, description, segment, source, assumed_freq, assumed_pain, status)
  values
    (uid,
     'Contadores de pyme pierden horas cuadrando el IVA cada mes',
     'El cierre mensual de IVA implica revisar facturas manualmente en planillas.',
     'contadores de pyme', 'entrevista', 5, 5, 'validando')
  returning id into p_validando;

  insert into public.assumptions (problem_id, statement, risk) values
    (p_validando, 'El cierre de IVA les toma más de 3 horas al mes', 'alto'),
    (p_validando, 'Ya pagan por alguna herramienta parche (Excel avanzado, asistente)', 'alto'),
    (p_validando, 'El contador decide y puede pagar una solución', 'medio');

  -- 5 entrevistas para alcanzar el mínimo
  insert into public.interviews (problem_id, interviewee, segment, channel, date, raw_notes) values
    (p_validando, 'Carla M.', 'contadora pyme', 'call', current_date - 20, 'El mes pasado se quedó hasta tarde cuadrando IVA.'),
    (p_validando, 'José P.', 'contador pyme', 'presencial', current_date - 18, 'Usa una planilla con macros que él mismo armó.'),
    (p_validando, 'Marta R.', 'contadora pyme', 'whatsapp', current_date - 15, 'Paga a una asistente para que revise facturas.'),
    (p_validando, 'Luis A.', 'contador pyme', 'call', current_date - 10, 'Dice que es lo más tedioso del mes.'),
    (p_validando, 'Ana T.', 'contadora pyme', 'call', current_date - 5, 'Perdió un cliente por un error en una declaración.')
  ;

  -- Evidencia para la primera entrevista (señales fuertes positivas)
  select id into iv from public.interviews where problem_id = p_validando order by date limit 1;
  insert into public.evidence (interview_id, problem_id, category, content, weight) values
    (iv, p_validando, 'frecuencia', 'Le pasa todos los meses, sin falta', 2),
    (iv, p_validando, 'dolor', 'Se quedó trabajando hasta la madrugada', 2),
    (iv, p_validando, 'workaround', 'Armó una planilla con macros para sobrellevarlo', 2),
    (iv, p_validando, 'disposicion_pago', 'Paga a una asistente part-time para esto', 2),
    (iv, p_validando, 'presupuesto', 'Ella misma decide las herramientas que usa', 1);

  -- recalculo simple del score guardado (suma normalizada aproximada)
  update public.problems set score = 88 where id = p_validando;

  -- ---- Problema 3: validado ----
  insert into public.problems
    (user_id, title, description, segment, source, assumed_freq, assumed_pain, status, score)
  values
    (uid,
     'Las cafeterías de barrio no saben qué producto les deja más margen',
     'Llevan las ventas en cuaderno y no analizan rentabilidad por producto.',
     'dueños de cafetería independiente', 'observacion', 4, 3, 'validado', 72);

end $$;

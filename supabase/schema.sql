-- ============================================================
-- INCORP ESTUDIO — Esquema SQL para Supabase (PostgreSQL)
-- Tablas: public.solicitudes, public.trabajadores
-- Ejecutar en Supabase SQL Editor → "New query"
-- ============================================================

-- ==================
-- TABLA: solicitudes
-- ==================
create table if not exists public.solicitudes (
  id                    text primary key,
  cliente               text not null,
  telefono              text not null,
  para_otra_persona     boolean not null default false,
  beneficiario_nombre   text,
  beneficiario_telefono text,
  comuna                text not null,
  sector                text not null default '',
  maps                  text not null default 'No especificado',
  categoria             text not null,
  servicio              text not null default '',
  descripcion           text not null default '',
  foto                  text,
  estado                text not null default 'NUEVA',
  trabajador_asignado   text not null default 'Sin asignar',
  fecha                 text not null default '',
  fecha_visita          text not null default '',
  hora_visita           text not null default '',
  bloque_visita         text not null default 'SIN_DEFINIR',
  nota_agenda           text not null default '',
  created_at            timestamptz not null default now()
);

comment on table public.solicitudes is 'Solicitudes de servicio técnico de INCORP ESTUDIO';

-- ==================
-- TABLA: trabajadores
-- ==================
create table if not exists public.trabajadores (
  id              text primary key,
  nombre          text not null,
  telefono        text not null default '',
  especialidades  text[] not null default '{}',
  estado          text not null default 'DISPONIBLE',
  created_at      timestamptz not null default now()
);

comment on table public.trabajadores is 'Maestros / trabajadores registrados en INCORP ESTUDIO';

-- ============================================================
-- Habilitar Row Level Security (RLS) en ambas tablas
-- ============================================================
alter table public.solicitudes enable row level security;
alter table public.trabajadores enable row level security;

-- ============================================================
-- Políticas RLS: permitir lectura/escritura desde la web
-- (anon key — usada por el cliente Supabase en el navegador)
-- ============================================================

-- solicitudes: SELECT
create policy "Lectura pública de solicitudes"
  on public.solicitudes for select
  using (true);

-- solicitudes: INSERT
create policy "Inserción pública de solicitudes"
  on public.solicitudes for insert
  with check (true);

-- solicitudes: UPDATE
create policy "Actualización pública de solicitudes"
  on public.solicitudes for update
  using (true)
  with check (true);

-- solicitudes: DELETE
create policy "Eliminación pública de solicitudes"
  on public.solicitudes for delete
  using (true);

-- trabajadores: SELECT
create policy "Lectura pública de trabajadores"
  on public.trabajadores for select
  using (true);

-- trabajadores: INSERT
create policy "Inserción pública de trabajadores"
  on public.trabajadores for insert
  with check (true);

-- trabajadores: UPDATE
create policy "Actualización pública de trabajadores"
  on public.trabajadores for update
  using (true)
  with check (true);

-- trabajadores: DELETE
create policy "Eliminación pública de trabajadores"
  on public.trabajadores for delete
  using (true);

-- ============================================================
-- Índice útil para ordenar solicitudes por fecha de creación
-- ============================================================
create index if not exists idx_solicitudes_created_at
  on public.solicitudes (created_at desc);

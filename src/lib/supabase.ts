import { createClient } from '@supabase/supabase-js';

// Credenciais do Supabase (projeto botzeta - compartilhado)
const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Prefixo para tabelas do ZETA Store (evitar conflito com outros projetos)
export const TABLE_PREFIX = 'zeta_';

// Nomes das tabelas
export const TABLES = {
    CATEGORIAS: `${TABLE_PREFIX}categorias`,
    PRODUTOS: `${TABLE_PREFIX}produtos`,
};

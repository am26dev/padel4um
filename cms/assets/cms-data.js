/* ==========================================================================
   PADEL4UM CMS — Dados de autenticação, utilizadores e dados de gestão
   NOTA: Em produção, estes dados devem ser geridos por um backend seguro.
   ========================================================================== */

/* ---- UTILIZADORES DE TESTE ---- */
const CMS_USERS = [
  /* ADMINISTRADORES */
  {
    id: "admin-001",
    name: "Administrador Principal",
    username: "admin",
    password: "Padel4um@2025",
    email: "admin@padel4um.ao",
    role: "admin",
    avatar: "AP",
    active: true,
    shift: null,
    permissions: ["all"],
    lastLogin: null,
    createdAt: "2024-01-01",
  },
  {
    id: "admin-002",
    name: "António Ferreira",
    username: "aferreira",
    password: "Padel4um#Admin2",
    email: "aferreira@padel4um.ao",
    role: "admin",
    avatar: "AF",
    active: true,
    shift: null,
    permissions: ["all"],
    lastLogin: null,
    createdAt: "2024-03-15",
  },

  /* OPERADORES — Turno Manhã (08:00–14:00) */
  {
    id: "op-001",
    name: "Carlos Domingos",
    username: "cdomingos",
    password: "Padel4um@Op1",
    email: "cdomingos@padel4um.ao",
    role: "operador",
    avatar: "CD",
    active: true,
    shift: "manha",
    shiftLabel: "Manhã · 08:00–14:00",
    permissions: ["reservas", "loja", "stock_view", "aulas"],
    lastLogin: null,
    createdAt: "2024-06-01",
  },
  {
    id: "op-002",
    name: "Maria Joaquina",
    username: "mjoaquina",
    password: "Padel4um@Op2",
    email: "mjoaquina@padel4um.ao",
    role: "operador",
    avatar: "MJ",
    active: true,
    shift: "manha",
    shiftLabel: "Manhã · 08:00–14:00",
    permissions: ["reservas", "loja", "stock_view", "aulas"],
    lastLogin: null,
    createdAt: "2024-06-01",
  },

  /* OPERADORES — Turno Tarde (14:00–20:00) */
  {
    id: "op-003",
    name: "Pedro Neto",
    username: "pneto",
    password: "Padel4um@Op3",
    email: "pneto@padel4um.ao",
    role: "operador",
    avatar: "PN",
    active: true,
    shift: "tarde",
    shiftLabel: "Tarde · 14:00–20:00",
    permissions: ["reservas", "loja", "stock_view", "aulas"],
    lastLogin: null,
    createdAt: "2024-06-01",
  },
  {
    id: "op-004",
    name: "Ana Luísa Sousa",
    username: "alsousa",
    password: "Padel4um@Op4",
    email: "alsousa@padel4um.ao",
    role: "operador",
    avatar: "AS",
    active: true,
    shift: "tarde",
    shiftLabel: "Tarde · 14:00–20:00",
    permissions: ["reservas", "loja", "stock_view", "aulas"],
    lastLogin: null,
    createdAt: "2024-07-10",
  },

  /* OPERADORES — Turno Noite (20:00–22:00) */
  {
    id: "op-005",
    name: "João Baptista",
    username: "jbaptista",
    password: "Padel4um@Op5",
    email: "jbaptista@padel4um.ao",
    role: "operador",
    avatar: "JB",
    active: true,
    shift: "noite",
    shiftLabel: "Noite · 20:00–22:00",
    permissions: ["reservas", "stock_view"],
    lastLogin: null,
    createdAt: "2024-08-20",
  },
];

/* ---- PERMISSÕES POR ROLE ---- */
const PERMISSIONS = {
  admin: {
    label: "Administrador",
    color: "blue",
    modules: ["dashboard", "produtos", "stock", "reservas", "aulas", "encomendas", "utilizadores", "relatorios", "configuracoes"],
    canEdit: true,
    canDelete: true,
    canManageUsers: true,
  },
  operador: {
    label: "Operador",
    color: "green",
    modules: ["dashboard", "reservas", "aulas", "encomendas"],
    canEdit: true,
    canDelete: false,
    canManageUsers: false,
  },
};

/* ---- DADOS DE DEMONSTRAÇÃO ---- */

/* Reservas */
const DEMO_RESERVAS = [
  { id: "R001", cliente: "Luís Mateus", telefone: "+244 923 456 789", campo: "Campo 1", data: "2025-06-19", hora: "09:00", duracao: 90, valor: 8500, status: "confirmada", pago: true },
  { id: "R002", cliente: "Sofia Carvalho", telefone: "+244 912 345 678", campo: "Campo 2", data: "2025-06-19", hora: "10:30", duracao: 60, valor: 6000, status: "confirmada", pago: false },
  { id: "R003", cliente: "Miguel Santos", telefone: "+244 934 567 890", campo: "Campo 1", data: "2025-06-19", hora: "14:00", duracao: 90, valor: 8500, status: "pendente", pago: false },
  { id: "R004", cliente: "Catarina Lima", telefone: "+244 945 678 901", campo: "Campo 2", data: "2025-06-20", hora: "08:00", duracao: 60, valor: 6000, status: "confirmada", pago: true },
  { id: "R005", cliente: "Ricardo Alves", telefone: "+244 956 789 012", campo: "Campo 1", data: "2025-06-20", hora: "16:00", duracao: 120, valor: 11000, status: "confirmada", pago: true },
  { id: "R006", cliente: "Fernanda Costa", telefone: "+244 967 890 123", campo: "Campo 2", data: "2025-06-21", hora: "09:00", duracao: 90, valor: 8500, status: "cancelada", pago: false },
  { id: "R007", cliente: "Grupo Empresa XYZ", telefone: "+244 978 901 234", campo: "Campo 1 + 2", data: "2025-06-22", hora: "10:00", duracao: 120, valor: 22000, status: "confirmada", pago: true },
  { id: "R008", cliente: "David Mendes", telefone: "+244 989 012 345", campo: "Campo 1", data: "2025-06-23", hora: "18:00", duracao: 60, valor: 6000, status: "pendente", pago: false },
];

/* Aulas */
const DEMO_AULAS = [
  { id: "A001", aluno: "Beatriz Ferreira", nivel: "Iniciante", treinador: "Coach Paulo", dia: "Segunda", hora: "09:00", tipo: "Individual", valor: 12000, status: "ativa" },
  { id: "A002", aluno: "Grupo Manhã (4 alunos)", nivel: "Intermédio", treinador: "Coach Paulo", dia: "Terça/Quinta", hora: "10:00", tipo: "Grupo", valor: 5500, status: "ativa" },
  { id: "A003", aluno: "Rafael Teixeira", nivel: "Avançado", treinador: "Coach Ana", dia: "Segunda/Quarta/Sexta", hora: "07:00", tipo: "Individual", valor: 15000, status: "ativa" },
  { id: "A004", aluno: "Grupo Tarde (6 alunos)", nivel: "Iniciante", treinador: "Coach Ana", dia: "Sábado", hora: "15:00", tipo: "Grupo", valor: 4500, status: "ativa" },
  { id: "A005", aluno: "Crianças (8 alunos)", nivel: "Júnior", treinador: "Coach Paulo", dia: "Sábado", hora: "10:00", tipo: "Grupo Júnior", valor: 4000, status: "ativa" },
  { id: "A006", aluno: "Mariana Oliveira", nivel: "Iniciante", treinador: "Coach Ana", dia: "Quarta", hora: "18:00", tipo: "Individual", valor: 12000, status: "suspensa" },
];

/* Encomendas */
const DEMO_ENCOMENDAS = [
  { id: "E2025-0089", cliente: "Jorge Pinto", email: "jorge@email.com", total: 289000, itens: 1, status: "processando", pagamento: "Multicaixa Express", data: "2025-06-18" },
  { id: "E2025-0088", cliente: "Vanessa Nunes", email: "vanessa@email.com", total: 172000, itens: 3, status: "enviada", pagamento: "é-Kwanza QR", data: "2025-06-17" },
  { id: "E2025-0087", cliente: "Clube Desportivo Luanda", email: "cdl@email.com", total: 1450000, itens: 12, status: "entregue", pagamento: "Referência Pay4all", data: "2025-06-15" },
  { id: "E2025-0086", cliente: "Tiago Rocha", email: "tiago@email.com", total: 138000, itens: 1, status: "entregue", pagamento: "Multicaixa Express", data: "2025-06-14" },
  { id: "E2025-0085", cliente: "Sandra Lopes", email: "sandra@email.com", total: 65000, itens: 2, status: "cancelada", pagamento: "é-Kwanza QR", data: "2025-06-12" },
  { id: "E2025-0084", cliente: "Paulo Mendes", email: "paulo@email.com", total: 320000, itens: 2, status: "entregue", pagamento: "Cartão Multicaixa", data: "2025-06-10" },
];

/* Stock — produtos com stock baixo */
const DEMO_STOCK_ALERTS = [
  { produto: "Bullpadel Vertex 04", sku: "BP-V04-BL", stock: 2, minimo: 5, categoria: "Raquetes" },
  { produto: "Overgrips GB1604 (pack 12)", sku: "BP-OG-12", stock: 3, minimo: 10, categoria: "Acessórios" },
  { produto: "Bolas Premier Pro (caixa)", sku: "BP-BALL-24", stock: 1, minimo: 3, categoria: "Bolas" },
  { produto: "Polo Técnico Bramo (M)", sku: "BP-POLO-M", stock: 0, minimo: 5, categoria: "Têxtil" },
];

/* Autenticação simples (localStorage) */
const CMS_AUTH = {
  login(username, password) {
    const user = CMS_USERS.find(u => u.username === username && u.password === password && u.active);
    if (user) {
      const session = { ...user, loginTime: new Date().toISOString() };
      delete session.password;
      localStorage.setItem("p4um_cms_session", JSON.stringify(session));
      user.lastLogin = new Date().toISOString();
      return session;
    }
    return null;
  },
  logout() {
    localStorage.removeItem("p4um_cms_session");
  },
  getSession() {
    try { return JSON.parse(localStorage.getItem("p4um_cms_session")); } catch { return null; }
  },
  hasPermission(session, module) {
    if (!session) return false;
    if (session.role === "admin") return true;
    const perms = PERMISSIONS[session.role];
    return perms && perms.modules.includes(module);
  },
  canEdit(session) {
    if (!session) return false;
    return PERMISSIONS[session.role]?.canEdit || false;
  },
  canDelete(session) {
    if (!session) return false;
    return PERMISSIONS[session.role]?.canDelete || false;
  },
  canManageUsers(session) {
    if (!session) return false;
    return PERMISSIONS[session.role]?.canManageUsers || false;
  },
};

window.CMS = { USERS: CMS_USERS, PERMISSIONS, AUTH: CMS_AUTH, DEMO: { RESERVAS: DEMO_RESERVAS, AULAS: DEMO_AULAS, ENCOMENDAS: DEMO_ENCOMENDAS, STOCK_ALERTS: DEMO_STOCK_ALERTS } };

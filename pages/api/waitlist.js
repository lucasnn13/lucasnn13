/**
 * POST /api/waitlist
 * Recebe { email } e registra na lista de espera.
 *
 * MVP: armazena em memória (se reiniciar o servidor, reseta).
 * Próximo passo: substituir `store` por Supabase / PlanetScale / Prisma.
 *
 * Body:    { email: string }
 * Returns: { success: true, position: number }
 *          { error: string }  (400 | 405 | 409)
 */

// Em memória — substituir por DB na fase de backend
const waitlist = new Map(); // email → { createdAt, position }

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Método não permitido" });
  }

  const { email } = req.body ?? {};

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ error: "E-mail inválido" });
  }

  const normalized = email.toLowerCase().trim();

  if (waitlist.has(normalized)) {
    return res.status(409).json({ error: "E-mail já cadastrado", position: waitlist.get(normalized).position });
  }

  const position = waitlist.size + 1;
  waitlist.set(normalized, { createdAt: new Date().toISOString(), position });

  console.log(`[waitlist] #${position} → ${normalized}`);

  return res.status(200).json({ success: true, position });
}

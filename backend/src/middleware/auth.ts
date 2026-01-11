import { Request, Response, NextFunction } from "express";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// service role is OK on backend (never expose to client)
const supabaseAdmin = createClient(supabaseUrl, serviceKey);

export interface AuthedRequest extends Request {
  userId?: string;
}

export async function requireUser(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing Bearer token" });
    }

    const token = authHeader.slice("Bearer ".length).trim();
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({ error: "Invalid token" });
    }

    req.userId = data.user.id;
    next();
  } catch {
    return res.status(500).json({ error: "Auth middleware failed" });
  }
}

export { supabaseAdmin };

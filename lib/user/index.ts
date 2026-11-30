import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type UserRole = "admin" | "user";

export type User = {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  created_at: string;
};

const DATA_FILE = path.join(process.cwd(), "database", "users.json");

export async function loadUsers(): Promise<User[]> {
  const raw = await readFile(DATA_FILE, "utf8");
  return JSON.parse(raw) as User[];
}

export async function saveUsers(users: User[]): Promise<void> {
  await writeFile(DATA_FILE, JSON.stringify(users, null, 2) + "\n", "utf8");
}

export async function findUserById(id: string): Promise<User | null> {
  const users = await loadUsers();
  return users.find((u) => u.id === id) ?? null;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const users = await loadUsers();
  const target = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === target) ?? null;
}

export async function addUser(
  input: Omit<User, "id" | "created_at">,
): Promise<User> {
  const users = await loadUsers();
  const user: User = {
    ...input,
    email: input.email.trim().toLowerCase(),
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  users.push(user);
  await saveUsers(users);
  return user;
}

export async function updateUser(
  id: string,
  patch: Partial<Omit<User, "id" | "created_at">>,
): Promise<User | null> {
  const users = await loadUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...patch };
  await saveUsers(users);
  return users[index];
}

export async function deleteUser(id: string): Promise<boolean> {
  const users = await loadUsers();
  const next = users.filter((u) => u.id !== id);
  if (next.length === users.length) return false;
  await saveUsers(next);
  return true;
}
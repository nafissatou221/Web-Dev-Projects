export const DEMO_ACCOUNTS = {
  member: {
    email: "member@lifebalance.app",
    password: "Demo1234!",
    label: "Demo member",
    detail: "Tasks, budget and settings",
  },
  admin: {
    email: "admin@lifebalance.app",
    password: "Admin1234!",
    label: "Demo admin",
    detail: "Everything a member has, plus the admin role",
  },
} as const;

export type DemoKind = keyof typeof DEMO_ACCOUNTS;

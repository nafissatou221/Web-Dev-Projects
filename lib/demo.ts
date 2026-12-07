export const DEMO_ACCOUNTS = {
  member: {
    email: "member@lifebalance.app",
    password: "Demo1234!",
    label: "Demo member",
    detail: "Tasks, budget and one unlocked guide",
  },
  admin: {
    email: "admin@lifebalance.app",
    password: "Admin1234!",
    label: "Demo admin",
    detail: "Publish guides, grant licences, view audit",
  },
} as const;

export type DemoKind = keyof typeof DEMO_ACCOUNTS;

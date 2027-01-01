export const COMMITTEES = [
  { id: "CHOIR", name: "Choir" },
  { id: "YOUTH", name: "Youth" },
  { id: "WOMEN", name: "Women's Fellowship" },
  { id: "MEN", name: "Men's Fellowship" },
  { id: "USHERS", name: "Ushers" },
  { id: "MEDIA", name: "Media & Tech" },
  { id: "EVANGELISM", name: "Evangelism" },
  { id: "WELFARE", name: "Welfare" },
  { id: "CHILDREN", name: "Children's Ministry" },
  { id: "MAINTENANCE", name: "Maintenance" },
];

export const PERIODS = [
  { id: "MID", label: "Mid-Year Thanksgiving" },
  { id: "END", label: "End-Year Thanksgiving" },
];

export const STATUSES = [
  "Draft",
  "Submitted",
  "Under Review",
  "Needs Revision",
  "Approved",
  "Rejected",
];

export const loadBudgets = () => {
  const raw = localStorage.getItem("church_budgets");
  return raw ? JSON.parse(raw) : [];
};

export const saveBudgets = (budgets) => {
  localStorage.setItem("church_budgets", JSON.stringify(budgets));
};

export const loadNotifications = () => {
  const raw = localStorage.getItem("church_notifications");
  return raw ? JSON.parse(raw) : [];
};

export const saveNotifications = (notifications) => {
  localStorage.setItem("church_notifications", JSON.stringify(notifications));
};
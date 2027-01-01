export const COMMITTEES = [
  { id: "CHOIR", name: "Choir", notifyEmail: "choir@church.com" },
  { id: "YOUTH", name: "Youth", notifyEmail: "youth@church.com" },
  { id: "WOMEN", name: "Women's Fellowship", notifyEmail: "women@church.com" },
  { id: "MEN", name: "Men's Fellowship", notifyEmail: "men@church.com" },
  { id: "USHERS", name: "Ushers", notifyEmail: "ushers@church.com" },
  { id: "MEDIA", name: "Media & Tech", notifyEmail: "media@church.com" },
  { id: "EVANGELISM", name: "Evangelism", notifyEmail: "evangelism@church.com" },
  { id: "WELFARE", name: "Welfare", notifyEmail: "welfare@church.com" },
  { id: "CHILDREN", name: "Children's Ministry", notifyEmail: "children@church.com" },
  { id: "MAINTENANCE", name: "Maintenance", notifyEmail: "maintenance@church.com" },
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
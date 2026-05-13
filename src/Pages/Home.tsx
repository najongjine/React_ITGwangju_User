import React from "react";
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  Grid,
  Page,
  Section,
  StatCard,
  TextInput,
} from "../components/common";

type Member = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: "active" | "pending" | "blocked";
};

const members: Member[] = [
  {
    id: 1,
    name: "김관리",
    email: "admin@example.com",
    role: "관리자",
    status: "active",
  },
  {
    id: 2,
    name: "박운영",
    email: "manager@example.com",
    role: "운영자",
    status: "pending",
  },
  {
    id: 3,
    name: "이사용",
    email: "user@example.com",
    role: "사용자",
    status: "blocked",
  },
];

const statusText = {
  active: "활성",
  pending: "대기",
  blocked: "차단",
};

const statusColor = {
  active: "green",
  pending: "blue",
  blocked: "red",
} as const;

const Home: React.FC = () => {
  return (
    <div>
      <div>Home</div>
    </div>
  );
};

export default Home;

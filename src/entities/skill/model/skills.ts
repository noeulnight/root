export type SkillCategory = {
  title: string;
  description: string;
  skills: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    title: "Kubernetes & GitOps",
    description: "홈랩 클러스터 운영, GitOps 배포",
    skills: [
      "K3s",
      "Argo CD",
      "Helm",
      "Istio Ambient",
      "Tailscale",
      "Sealed Secrets",
      "Prometheus",
      "Grafana",
      "OCI",
    ],
  },
  {
    title: "Cloud & Delivery",
    description: "AWS 인프라, 컨테이너 배포 파이프라인",
    skills: [
      "AWS VPC",
      "EKS",
      "ECS",
      "ECR",
      "ALB",
      "Route 53",
      "CloudFront",
      "S3",
      "API Gateway",
      "CodePipeline",
      "CodeBuild",
      "GitHub Actions",
      "Docker",
      "QEMU (multi-arch)",
    ],
  },
  {
    title: "Backend & Realtime",
    description: "TypeScript·Go API, 실시간 처리",
    skills: [
      "TypeScript",
      "NestJS",
      "ExpressJS",
      "Go",
      "PostgreSQL",
      "Prisma",
      "SSE",
      "SSH2",
      "Reverse Proxy",
      "TCP Tunneling",
    ],
  },
  {
    title: "Frontend & Apps",
    description: "지도 웹, Obsidian 플러그인, macOS 앱",
    skills: [
      "React",
      "Vite",
      "Leaflet",
      "Tailwind CSS",
      "Swift",
      "Obsidian Plugin",
    ],
  },
  {
    title: "Data & Media",
    description: "캐시, 미디어 처리, 메일",
    skills: [
      "S3-compatible Cache",
      "HTTP Cache",
      "FFmpeg",
      "HLS",
      "GraphQL",
      "SMTP",
      "IMAP",
      "CloudWatch",
    ],
  },
];

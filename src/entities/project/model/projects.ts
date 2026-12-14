export type ProjectLink = {
  label: string;
  href: string;
};

export type ProjectItem = {
  slug: string;
  title: string;
  startDate: string;
  period: string;
  summary: string;
  stack: string[];
  highlights: string[];
  links?: ProjectLink[];
};

export const projects: ProjectItem[] = [
  {
    slug: "osmproxy",
    title: "OpenStreetMap 타일 프록시 구축",
    startDate: "2026-04-30",
    period: "2026.04.30 ~ 2026.05.03",
    summary:
      "OpenStreetMap 타일을 S3 호환 스토리지에 캐싱해서 반복 요청을 빠르게 돌려주는 타일 프록시",
    stack: [
      "TypeScript",
      "ExpressJS",
      "S3",
      "Docker",
      "OpenStreetMap",
      "HTTP Cache",
    ],
    highlights: [
      "S3 호환 타일 캐시",
      "오래된 캐시는 먼저 응답하고 백그라운드에서 갱신",
      "캐시 응답 21ms, upstream 대비 약 41배 빠름",
    ],
    links: [
      { label: "Live", href: "https://osm.lth.so" },
      { label: "GitHub", href: "https://github.com/noeulnight/osmproxy" },
    ],
  },
  {
    slug: "home-server",
    title: "홈 서버 구축",
    startDate: "2025-08-01",
    period: "2025.08 ~ 진행 중",
    summary:
      "K3s 위에 GitOps, Istio Ambient, Tailscale을 얹어 직접 운영 중인 홈랩",
    stack: [
      "K3s",
      "Argo CD",
      "Helm",
      "Istio Ambient",
      "Tailscale",
      "Prometheus",
      "Grafana",
    ],
    highlights: [
      "수동 배포 95% 이상 제거",
      "롤백 시간 평균 30분 → 10분",
      "트래픽·리소스 지표를 한 곳에서 모니터링",
    ],
    links: [
      { label: "Live", href: "https://arch.lth.so" },
      { label: "GitHub", href: "https://github.com/noeulnight/homelab" },
    ],
  },
  {
    slug: "competition-architecture",
    title: "대회 아키텍처 배포",
    startDate: "2022-01-01",
    period: "2022",
    summary:
      "전국기능경기대회 클라우드컴퓨팅 과제에 맞춰 구성한 AWS 고가용성 아키텍처",
    stack: [
      "AWS VPC",
      "EKS",
      "ECR",
      "ALB",
      "CloudWatch",
      "CodePipeline",
      "ECS",
    ],
    highlights: [
      "VPC 분리, EKS, ALB로 고가용성 구성",
      "CodePipeline으로 컨테이너 빌드·배포 자동화",
      "CloudWatch 모니터링",
    ],
  },
  {
    slug: "media-transcoding",
    title: "미디어 트랜스코딩 서비스 구축",
    startDate: "2025-09-22",
    period: "2025.09.22 ~ 2025.09.25",
    summary:
      "영상을 HLS로 트랜스코딩·암호화하고 테넌트별 사용량을 관리하는 서비스",
    stack: [
      "API Gateway",
      "ECS",
      "S3",
      "CloudFront",
      "TypeScript",
      "NestJS",
      "FFmpeg",
    ],
    highlights: [
      "요청이 올 때만 ECS Task 실행, 유휴 비용 없음",
      "Usage Plan으로 테넌트별 사용량 추적",
      "License API로 유료 콘텐츠 접근 제어",
    ],
  },
  {
    slug: "proton-bridge-web-api",
    title: "Proton Mail Bridge Web API 구현",
    startDate: "2026-02-01",
    period: "2026.02",
    summary:
      "Proton Mail Bridge에 HTTP API를 붙여 클러스터 안에서 SMTP/IMAP을 쓸 수 있게 만든 프로젝트",
    stack: ["K3s", "Argo CD", "Docker", "QEMU (multi-arch)"],
    highlights: [
      "로컬 앱이던 Bridge를 서버용 API로",
      "QEMU로 ARM64 이미지 빌드",
      "클러스터 내부 서비스에서 E2E 암호화 메일 사용",
    ],
    links: [
      { label: "Live", href: "https://bridge.lth.so" },
      { label: "GitHub", href: "https://github.com/noeulnight/bridge" },
    ],
  },
  {
    slug: "hole-tunnel-service",
    title: "세션 기반 SSH 터널 게이트웨이 구축",
    startDate: "2026-03-04",
    period: "2026.03.04 ~ 2026.03.05",
    summary:
      "SSH 포트 포워딩에 도메인 라우팅과 트래픽 모니터링을 붙인 터널 서비스",
    stack: [
      "NestJS",
      "TypeScript",
      "SSH2",
      "SSE",
      "http-proxy-middleware",
      "Joi",
      "Docker",
    ],
    highlights: [
      "세션마다 랜덤 도메인 발급",
      "HTTP/TCP 트래픽을 SSE로 실시간 확인",
      "비밀번호/무인증 모드, 호스트 키 자동 생성",
    ],
    links: [
      { label: "Live", href: "https://tunnel.lth.so" },
      {
        label: "Monitoring",
        href: "https://monitoring.lth.so/d/hole-backend-overview/hole?orgId=1&from=now-6h&to=now&timezone=browser&refresh=10s",
      },
      { label: "GitHub", href: "https://github.com/noeulnight/hole" },
    ],
  },
  {
    slug: "railroad-live-map",
    title: "코레일 실시간 지도 및 통계 서비스 구축",
    startDate: "2026-03-09",
    period: "2026.03.09 ~ 2026.03.12",
    summary:
      "코레일 열차 정보를 5초마다 받아와 실시간 지도와 운행 통계로 보여주는 서비스",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Leaflet",
      "NestJS",
      "PostgreSQL",
      "Prisma",
      "SSE",
    ],
    highlights: [
      "5초 간격 폴링으로 열차 위치 추적",
      "SSE로 변경분만 보내 지도 동기화",
      "역별·열차 종류별 지연 통계",
    ],
    links: [
      { label: "Live", href: "https://train.lth.so" },
      { label: "GitHub", href: "https://github.com/noeulnight/railroad" },
    ],
  },
];

export const projectsByStartDateDesc = [...projects].sort(
  (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
);

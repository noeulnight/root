export type Award = {
  slug: string;
  date: string;
  title: string;
  summary: string;
  highlight: boolean;
  organization?: string;
};

export const awards: Award[] = [
  {
    slug: "one-company-project-minister-award",
    date: "2023.11",
    title: "1인 1기업 프로젝트 중기부장관상",
    summary:
      "서비스 아이템을 직접 기획하고 사업화 가능성까지 검증하는 프로젝트 대회",
    highlight: true,
  },
  {
    slug: "worldskills-national-selection-cloud-computing-2023",
    date: "2023.07",
    title: "세계 기능경기대회 국가대표 선발전 3위",
    summary: "국제기능올림픽 클라우드컴퓨팅 직종 국가대표 선발전",
    highlight: true,
  },
  {
    slug: "national-skills-cloud-computing-silver-2022",
    date: "2022.08",
    title: "전국 기능경기대회 클라우드컴퓨팅부문 은메달",
    summary: "클라우드 아키텍처를 설계·배포·운영하는 실기 대회",
    highlight: true,
  },
  {
    slug: "smarteen-app-plus-challenge-2022",
    date: "2022.04 - 2022.11",
    title: "Smarteen App+ Challenge 2022 생활정보 부문 최우수상",
    summary: "생활 속 문제를 앱으로 해결하는 청소년 앱 개발 대회",
    highlight: false,
  },
  {
    slug: "regional-skills-cloud-computing-silver-2022",
    date: "2022.04",
    title: "지방 기능경기대회 클라우드컴퓨팅부문 은상",
    summary: "전국기능경기대회 지역 예선",
    highlight: false,
  },
  {
    slug: "regional-skills-cloud-computing-silver-2021",
    date: "2021.04",
    title: "지방 기능경기대회 클라우드컴퓨팅부문 은상",
    summary: "전국기능경기대회 지역 예선",
    highlight: false,
  },
  {
    slug: "gyeongbuk-creative-convergence-hackathon-grand-prize-2020",
    date: "2020",
    title: "경상북도 창의융합 해커톤 최우수상",
    summary: "지역·생활 문제를 주제로 한 팀 해커톤",
    highlight: false,
  },
  {
    slug: "gyeongbuk-creative-convergence-hackathon-excellence-2019",
    date: "2019",
    title: "경상북도 창의융합 해커톤 우수상",
    summary: "지역·생활 문제를 주제로 한 팀 해커톤",
    highlight: false,
  },
];

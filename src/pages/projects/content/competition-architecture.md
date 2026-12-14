2022년 전국기능경기대회 클라우드컴퓨팅 직종 과제를 준비하면서 AWS 관리형 서비스로 고가용성 아키텍처를 구성한 기록입니다.

```mermaid
flowchart LR
  Developer[Code change] --> Pipeline[CodePipeline]
  Pipeline --> Build[CodeBuild]
  Build --> Registry[ECR]
  Registry --> EKS[EKS workloads]
  Internet[Users] --> ALB[Application Load Balancer]
  ALB --> EKS
  EKS --> Metrics[CloudWatch]
```

## 기술 스택

- AWS VPC
- EKS
- ECR
- ALB
- CloudWatch
- CodePipeline
- ECS

## 과제 조건

- 정해진 시간 안에 Kubernetes 기반 인프라를 요구사항대로 정확히 구성해야 함
- 네트워크 분리, 로드밸런싱, 배포 자동화까지 포함
- 코드가 바뀌면 빌드부터 배포까지 자동으로 이어지는 CI/CD 필요

## 구성

- VPC를 Public/Private 서브넷으로 나누고 Bastion EC2를 둠
- EKS에 Managed Node Group 2개를 만들고, 애플리케이션마다 Pod를 2개 이상 띄움
- 이미지는 ECR에 올리고, 트래픽은 ALB로 분산, 모니터링은 CloudWatch로 구성
- CodeCommit → CodeBuild → CodeDeploy → CodePipeline으로 빌드·배포 자동화
- ECS 배포 자동화도 따로 만들고 ALB, Route 53까지 연결

## 결과

- 과제 요구사항을 모두 충족하는 아키텍처 완성
- 이미지 빌드 → ECR 푸시 → ECS 배포까지 한 번에 도는 파이프라인 구축

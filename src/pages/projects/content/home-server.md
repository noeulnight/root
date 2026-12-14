Oracle Cloud 위에 K3s로 홈랩을 구축하고, GitOps·네트워크·모니터링을 하나씩 정리해 온 프로젝트입니다. 지금도 계속 운영하면서 고치고 있습니다.

```mermaid
flowchart LR
  Git[Git repository] --> Argo[Argo CD]
  Argo --> K3s[K3s cluster]
  Secrets[Sealed Secrets] --> K3s
  Tailnet[Tailscale network] --> K3s
  K3s --> Mesh[Istio Ambient mesh]
  Mesh --> Observability[Prometheus and Grafana]
```

## 기술 스택

- K3s
- Argo CD
- Helm
- Istio Ambient
- Tailscale
- Prometheus
- Grafana

## 처음 상태

- 손으로 배포하다 보니 환경마다 설정이 달라지고, 뭘 언제 바꿨는지 추적이 안 됨
- Secret을 평문으로 관리하고 있었음
- 클라우드와 로컬 네트워크가 나뉘어 있어서 공인 포트를 여는 데 의존
- 리소스·애플리케이션·트래픽 지표가 따로 놀아서 장애 조짐을 빨리 알아채기 어려움
- NGINX Ingress 구조로는 계속 늘어나는 서비스를 관리하기 버거움

## 바꾼 것

- Argo CD pull 방식 GitOps로 전환해 Git 저장소를 기준으로 클러스터 상태를 관리
- Sealed Secrets로 Secret을 암호화해서 Git에 두고, 클러스터 안에서만 복호화
- 서비스 배포를 Helm 차트로 통일하고 환경별 값 분리, PR마다 GitHub Actions로 사전 검증
- Tailscale(Operator, Subnet Route)과 Split DNS(Technitium + CoreDNS)로 클라우드·로컬 접근 경로 통합
- Prometheus + Grafana에 Istio 메트릭까지 묶어 모니터링 구성, NGINX Ingress → Istio Ambient 무중단 전환

## 결과

- 수동 배포 95% 이상 제거, 모든 변경이 Git 이력으로 남음
- 롤백은 Git revert로 처리, 평균 30분 걸리던 게 10분 정도로 줄어듦
- 외부에 여는 포트는 80/443 위주로 줄이고, SSH는 Tailnet으로만 접근
- 클러스터·앱·트래픽 지표를 한 곳에서 볼 수 있어 장애 원인 찾는 시간이 줄어듦

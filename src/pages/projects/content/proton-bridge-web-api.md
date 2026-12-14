로컬에서만 돌아가던 Proton Mail Bridge를 서버에서 쓸 수 있도록 HTTP API를 붙이고, ARM 이미지까지 빌드한 프로젝트입니다.

```mermaid
flowchart LR
  Services[Cluster services] --> API[Bridge Web API]
  API --> Bridge[Proton Mail Bridge]
  Bridge --> Mail[Proton Mail]
  Repo[Bridge fork] --> Build[Multi arch build]
  Build --> Images[AMD64 and ARM64 images]
  Images --> API
```

## 기술 스택

- K3s
- Argo CD
- Docker
- QEMU (multi-arch)

## 만든 이유

- Proton Mail은 Bridge를 거쳐야만 SMTP/IMAP을 쓸 수 있어서, 클러스터 안의 서비스에서 메일을 보내기가 어려웠음
- 기존 Bridge는 GUI/CLI용 로컬 앱이라 서버에서 돌리기에 맞지 않음
- 클라우드의 ARM 환경에서도 돌릴 수 있어야 했음

## 구현

- Bridge를 포크해서 계정 조회·관리용 HTTP API 추가
- CLI 앱을 서버에서 돌릴 수 있게 컨테이너로 패키징
- QEMU로 multi-arch 빌드를 구성해 ARM64 이미지 빌드
- 클러스터 내부 서비스에서 SMTP/IMAP을 바로 쓸 수 있도록 연결

## 결과

- 클러스터 안의 서비스들이 Proton Mail로 메일을 주고받을 수 있게 됨
- AMD64와 ARM64 모두 지원

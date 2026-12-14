영상이 업로드되면 HLS로 트랜스코딩·암호화하고, 테넌트별 사용량까지 관리하는 컨테이너 기반 처리 서비스입니다.

```mermaid
flowchart LR
  Tenant[Tenant request] --> Gateway[API Gateway]
  Gateway --> Task[ECS RunTask]
  Source[S3 source] --> Task
  Task --> FFmpeg[FFmpeg transcode]
  FFmpeg --> Output[S3 HLS output]
  Output --> CDN[CloudFront]
  Viewer[Licensed viewer] --> License[License API]
  License --> CDN
```

## 기술 스택

- API Gateway
- ECS
- S3
- CloudFront
- TypeScript
- NestJS
- FFmpeg

## 고민한 부분

- HLS 변환과 암호화는 CPU·메모리를 많이 먹어서, 큰 파일이 몰리면 병목이 생기기 쉬움
- 입력이 mp4가 아니면 한 번 더 변환해야 함
- ECS Task가 끝나면 로그를 따라가기 어렵고, API Gateway 로그도 로테이션 때문에 오래 남지 않음
- 테넌트별 사용량 추적과 유료 콘텐츠 접근 제어를 위한 키 관리가 필요함

## 구현

- S3에서 원본을 받아 mp4인지 확인하고, 아니면 변환·압축부터 진행
- FFmpeg로 HLS 트랜스코딩, 암호화 키 생성·적용 후 결과물을 S3에 업로드
- GitHub → CodeBuild → ECR로 이미지를 빌드하고, API Gateway의 AWS service integration으로 ECS RunTask 호출
- Task Definition에 16vCPU/32GB를 지정하고, Usage Plan + API Key로 테넌트별 요청 추적
- S3 오리진 + CloudFront 캐싱, 재생 권한을 확인하는 License API 구현

## 결과

- 항상 떠 있는 인스턴스 없이 요청이 올 때만 실행해서 유휴 비용을 없앰
- 테넌트별 요청량을 Usage Plan으로 추적하고 제한할 수 있게 됨
- License API로 유료 콘텐츠는 권한 있는 사용자만 볼 수 있게 함

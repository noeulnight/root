지도 클라이언트의 slippy-map 타일 요청을 받아서, 허용된 upstream에서 타일을 가져와 S3 호환 스토리지에 저장하고 다음부터는 캐시에서 바로 돌려주는 타일 프록시입니다.

```mermaid
flowchart LR
  Client[Map client] --> Proxy[Express tile proxy]
  Proxy --> Cache[(S3 compatible cache)]
  Proxy --> Upstream[Allowed upstream provider]
  Cache --> Proxy
  Upstream --> Proxy
  Proxy --> Client
```

## 기술 스택

- TypeScript
- ExpressJS
- S3
- Docker
- OpenStreetMap
- HTTP Cache

## 만든 이유

- 지도를 띄울 때마다 같은 타일을 반복 요청하게 되는데, 그만큼 upstream 응답 속도와 rate limit에 끌려다님
- 타일 origin을 여러 개 쓰려면 route 이름과 허용 origin 목록을 분리해서 관리해야 함
- 캐시가 hit인지 miss인지 stale인지 운영 중에 바로 확인하고 싶었음

## 구현

- `/tiles/:map/:z/:x/:y.:ext` 경로를 제공하고, `PROXY_MAPS` 설정으로 map 이름별 upstream origin을 allowlist로 관리
- 타일은 S3 호환 스토리지에 저장하고 `CACHE_TTL_MS` 기준으로 fresh/stale 판단
- miss면 upstream에서 가져와 저장 후 응답, stale이면 일단 캐시로 응답하고 백그라운드에서 갱신
- `X-Cache` 헤더로 HIT/MISS/STALE를 표시하고, `/tiles/:map/:z/:x/:y.:ext/info`로 캐시 메타데이터 조회
- Dockerfile과 GitHub Actions로 컨테이너 이미지 빌드

## 결과

- 반복 요청은 S3 캐시에서 처리돼서 upstream 호출이 줄고 지도 로딩도 빨라짐
- warm-cache 벤치마크에서 median 응답 시간 21.3ms (upstream 883.2ms 대비 약 41.5배)
- 헤더와 info API로 캐시 상태를 바로 볼 수 있어 문제 원인 찾기가 쉬워짐

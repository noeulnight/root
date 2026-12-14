코레일 열차 운행 정보를 모아서 실시간 지도와 통계로 보여주는 서비스입니다. train.lth.so에서 볼 수 있습니다.

```mermaid
flowchart LR
  Korail[Korail API] --> Poller[Five second poller]
  Poller --> Diff[Snapshot and delta engine]
  Diff --> Database[(PostgreSQL)]
  Diff --> Stream[SSE stream]
  Stream --> Map[Realtime map]
  Database --> Stats[Statistics dashboard]
```

## 기술 스택

- React
- TypeScript
- Vite
- Leaflet
- NestJS
- PostgreSQL
- Prisma
- SSE

## 만든 이유

- 열차 위치랑 지연 상황을 한눈에 볼 수 있는 화면이 없었음
- 실시간 지도와 통계를 같이 보여주려면 스트리밍과 시계열 집계를 동시에 처리해야 함
- 코레일 API 응답은 날짜·시간 형식이 제각각이라, 열차가 생기고 사라지고 움직이는 걸 제대로 추적하려면 정규화가 필요함

## 구현

- 코레일 API를 5초마다 폴링하고, 이전 스냅샷과 비교해서 생성·변경·제거 이벤트로 나눔
- 처음 접속하면 전체 스냅샷을 보내고, 그다음부터는 변경분만 SSE로 전송
- Prisma + PostgreSQL에 열차 스냅샷, 이벤트 로그, 시간대별 통계를 저장
- React + Leaflet으로 열차 위치를 지도에 표시하고, URL로 특정 열차를 선택·추적, 다크 모드 지원
- 운행 수, 지연률, 열차 종류별 비율, 역별 운행·지연 현황을 통계 탭에 차트·표로 정리

## 결과

- 전국 열차 위치와 지연 상태를 실시간으로 확인 가능
- 변경분만 보내는 구조라 지도 전체를 다시 그리지 않아도 되고 네트워크 사용량도 적음
- 실시간 지도와 누적 통계를 한 서비스에서 같이 볼 수 있음

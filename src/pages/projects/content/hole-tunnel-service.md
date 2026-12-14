SSH remote port forwarding에 도메인 라우팅과 세션 모니터링을 붙인 터널 서비스입니다. `ssh -R` 한 줄로 로컬 서비스를 외부에 열 수 있고, tunnel.lth.so에서 운영 중입니다.

```mermaid
flowchart LR
  Client[SSH client] --> SSH[SSH gateway]
  SSH --> Session[Session manager]
  Session --> Port[Forwarded port]
  Browser[HTTP request] --> Domain[Forward host domain]
  Domain --> Proxy[HTTP proxy]
  Proxy --> Port
  Session --> Events[SSE metrics stream]
```

## 기술 스택

- NestJS
- TypeScript
- SSH2
- SSE
- http-proxy-middleware
- Joi
- Docker

## 만든 이유

- 그냥 SSH 포트 포워딩만 쓰면 어떤 세션이 어떤 포트를 열었는지 알기 어렵고, 접속 주소를 사용자에게 따로 알려줘야 함
- 도메인으로 터널을 열려면 세션마다 host를 매핑하고 내부 포트로 라우팅하는 걸 서버가 직접 관리해야 함
- 터널별 트래픽이나 에러를 보려면 측정 지점이 따로 필요함

## 구현

- NestJS 위에 ssh2 서버를 올려 연결마다 세션을 만들고, `tcpip-forward` 요청이 오면 포트 풀에서 포트를 꺼내 바인딩
- 세션마다 랜덤 forward host를 발급하고, `<forwardHost>.<domain>`으로 들어온 요청을 http-proxy-middleware로 해당 포트에 연결
- 세션 조회 API와 SSE 스트림으로 연결, 포워드 추가·삭제, HTTP 요청 통계를 실시간으로 받아볼 수 있게 함
- HTTP 요청 수, 에러 수, 업·다운로드 바이트, TCP 연결 수를 세션 단위로 집계하고 snapshot 이벤트는 debounce 처리
- 비밀번호 인증과 무인증 모드 지원, 호스트 키가 없으면 ED25519 키 자동 생성

## 결과

- 세션별 host/port와 요청 통계를 바로 볼 수 있어서 터널 상태 확인이나 디버깅이 훨씬 편해짐
- 필요할 때 바로 꺼내 쓸 수 있는 가벼운 터널 백엔드를 갖추게 됨

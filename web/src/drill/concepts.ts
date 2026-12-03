/* 실습 드릴의 개념 태그. Worker(Codex 프롬프트)와 브라우저가 함께 쓴다. */
export const CONCEPTS: Record<string, string> = {
  fork: "fork 반환값·프로세스 복제",
  wait: "wait/waitpid·종료 상태·좀비",
  exec: "exec 계열·argv·NULL 끝",
  fd: "fd 테이블·open/close/read/write",
  dup2: "dup/dup2 리다이렉션",
  pipe: "pipe·안 쓰는 끝 닫기·EOF",
  buffer: "stdio 버퍼·fflush·fork 복제",
  signal: "시그널 핸들러·kill·async-signal-safe",
  thread: "pthread_create/join·인자 전달",
  mutex: "mutex·경쟁 상태",
  condvar: "조건 변수·while 재검사",
  mmap: "mmap·fstat",
  mem: "포인터·바이트·엔디언·비트",
  "sh-basic": "셸 변수·인자·따옴표",
  "sh-redir": "셸 리다이렉션·파이프·$?",
  "sh-ctrl": "셸 조건·반복·test",
};
export const CONCEPT_IDS = Object.keys(CONCEPTS);

/** 기존 실습 문제 → 개념 */
export const LAB_CONCEPT: Record<string, string> = {
  endian: "mem", bits: "mem", "fork-wait": "wait", "fork-n": "fork", exec: "exec", mycat: "fd", buffer: "buffer",
  "pipe-upper": "pipe", redirect: "dup2", "shell-pipe": "pipe", "mmap-count": "mmap", "shared-counter": "mmap",
  signal: "signal", mutex: "mutex", "thread-args": "thread", condvar: "condvar",
  "sh-args": "sh-basic", "sh-exit": "sh-redir", "sh-redirect": "sh-redir", "sh-stderr": "sh-redir", "sh-glob": "sh-basic",
  "sh-interp": "sh-basic", "sh-export": "sh-basic", "sh-quote": "sh-basic", "sh-test": "sh-ctrl", "sh-cut": "sh-redir",
};

/** 따라하기 → 개념 */
export const FOLLOW_CONCEPT: Record<string, string> = {
  "f-ptr": "mem", "f-malloc": "mem", "f-sext": "mem", "f-endian": "mem", "f-static": "mem", "f-stack": "mem",
  "f-fork-wait": "wait", "f-fork-n": "fork", "f-exec": "exec", "f-env": "exec", "f-buffer": "buffer",
  "f-cat": "fd", "f-fork-offset": "fd", "f-stdio": "fd",
  "f-pipe": "pipe", "f-dup": "dup2", "f-dup2": "dup2", "f-shell-pipe": "pipe", "f-nonblock": "pipe",
  "f-mmap": "mmap", "f-shared-mmap": "mmap",
  "f-signal": "signal", "f-sigint": "signal", "f-sigprocmask": "signal", "f-sigchld": "signal",
  "f-thread": "thread", "f-thread-ret": "thread", "f-mutex": "mutex", "f-cas": "mutex", "f-condvar": "condvar", "f-sem": "condvar",
  "f-sh-basics": "sh-ctrl", "f-sh-vars": "sh-basic", "f-sh-redirect": "sh-redir",
};

/** AI 가 만든 연습 문제 */
export type GenTask = {
  title: string;
  concept: string;
  statement: string;
  lang: "c" | "sh";
  starter: string;
  stdin: string;
  args: string[];
  /** 기대 표준 출력(정해지면). 비어 있으면 Codex 채점만 */
  expect: string;
};

/** Codex 채점 결과 */
export type DrillGrade = {
  score: number;
  pass: boolean;
  feedback: string;
  /** 모르는 개념 (CONCEPTS 키) */
  weak: string[];
  /** 가장 중요한 교정 한 줄 */
  fix: string;
  next: GenTask[];
};

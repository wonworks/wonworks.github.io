TEAM01_PRODUCT03 · Echo Ring (홍재원)

[실행]
- 오프라인: 압축을 풀고 index.html 더블클릭 → 인터넷·서버 없이 전체 페이지가 열립니다.
- 온라인: 이 폴더 안의 내용을 그대로 올리면 됩니다.

[페이지 구성]
시작 질문 → 체험(혼자 찾기 · 링 끼고 찾기 · 손가락 조임 방향) → 사용 장면(VIDEO-01 스크롤) → 제품 소개(헤어짐 · 부르기 · 만남 후 연결 해제 애니메이션) → 제품 체험 → 사용 안내 → 제품 상세(3D 구조 · 도면)

[폴더 구조]
index.html                     제품 페이지
images/
  IMG-01_hero.webp             대표 이미지
  IMG-02_detail-front.webp     디테일 01 · 정면
  IMG-03_detail-side.webp      디테일 02 · 측면
  IMG-04_detail-top.webp       디테일 03 · 윗면
  IMG-05_drawing.webp          제품 도면 (3각법 · 2:1)
  IMG-06~10_story-01~05.webp   사용 안내 장면 5컷
  IMG-11_scene-poster.webp     사용 장면 첫 화면
  IMG-12~27_scene-00~15.webp   사용 장면 프레임 시트 16장
models/
  3D-01_echo-ring.glb          3D 모델 (몸체 · 모터/스풀 · 와이어 · 반투명 밴드)
  3D-01_echo-ring-data.js      같은 모델 내장본 (더블클릭 실행용)
videos/
  VIDEO-01_scroll-scene.mp4    사용 장면 영상 (1600×900 · 15fps · 10.2초)
css/  js/  fonts/              스타일 · 인터랙션 · Pretendard 글꼴
  js/product-03-story.js       체험 게임
  js/product-03-ovv.js         제품 소개 동작 애니메이션
  js/product-03-xplode.js      3D 구조 뷰어
  js/product-03-main.js        제품 체험(사람 장면)

[모바일]
세로 화면에서는 자동으로 모바일 배치(사용 장면 크게 보기 · 체험 카드 하단 · 제품 소개 3칸). PC 화면은 그대로.

[3D 구조 뷰어]
스크롤하면 부품이 펼쳐짐 · 드래그 회전 · 시점 버튼(사선/정면/측면/평면) · 내부 구조 · 확대/축소 · 초기화

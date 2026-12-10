# 냥스탯 (NYANSTAT)

냥코 대전쟁 캐릭터 스탯 DB. 서버 없이 동작하는 정적 사이트입니다.

- 캐릭터 778종(형태 1,977개) · 정령 24종 · 적 캐릭터 709종 (한국판 수록분만)
- 등급 탭, 타겟 속성·효과·능력·무효·공격 타입 필터, 각종 정렬
- 캐릭터 상세: − / + 스텝퍼로 레벨별 체력·공격력·DPS
- 적 캐릭터: 속성 탭·정렬·검색, 상세에서 배율(%)별 체력·공격력·DPS
- 괄호 수치: 본능 스탯 보너스와 효과(엄청 강하다·맷집·초 데미지 등) 최대 적용

## 실행
`index.html`을 브라우저로 열거나, 이 저장소를 GitHub Pages(브랜치 `main`, 폴더 `/ (root)`)로 배포합니다.

## 파일
- `index.html`, `style.css`, `app.js` — 화면
- `calc.js` — 레벨별 스탯 계산식
- `data.js` — 캐릭터 데이터
- `enemy-data.js`, `enemy.js` — 적 캐릭터 데이터와 화면
- `img/`, `eimg/`, `icons/` — 캐릭터·적 이미지, 능력·속성 아이콘

## 출처
캐릭터 데이터·이미지·아이콘: [にゃんこ大戦争DB](https://battlecats-db.com/unit/) 아군 데이터와 [Battle Cats Stats](https://battlecatsstats.com/kr/units) 한국판 데이터 (2026-12-11 갱신). 적 캐릭터는 [にゃんこ大戦争DB 적 목록](https://battlecats-db.com/enemy/list/all.html)의 스탯·능력과 Battle Cats Stats의 한국어 이름·설명·이미지입니다. 한국판에 없는 일본판 전용 캐릭터·적은 넣지 않았습니다.
냥코 대전쟁 및 관련 이미지의 권리는 PONOS Corporation에 있습니다. 이 사이트는 비공식 팬 사이트입니다.

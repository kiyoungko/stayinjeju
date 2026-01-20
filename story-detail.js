// story-data.js
// - story.html, story-detail.html이 함께 쓰는 공용 데이터
// - i18n은 "스토리 자체가 ko/en을 가진다" (번역기로 본문을 번역하지 않음)

window.STORIES_DATA = {
  CAT_LABEL: {
    ko: { geum: "금등첨화", jeoji: "저지맨션", travel: "여행기", notice: "공지 · 블로그", review: "리뷰" },
    en: { geum: "Geumdeungcheomhwa", jeoji: "Jeoji Mansion", travel: "Travel", notice: "Notice · Blog", review: "Reviews" },
  },

  STORIES: [
    {
      id: "g-story-1",
      category: "geum",
      date: "2025.01.10",
      images: ["images/g01.jpg", "images/g10.jpg", "images/g11.jpg", "images/g12.jpg", "images/g13.jpg"],
      ko: {
        title: "정원으로 들어가는 하루 – 금등첨화에 도착한 날",
        body: `
첫날, 내비게이션이 가리키는 마지막 골목을 돌아 들어갔을 때
차창 밖 풍경이 갑자기 조용해졌다.
도로 끝에 하얀 집 한 채, 그리고 그 집을 감싸고 있는 정원.
도시에서 늘 보던 회색 건물 대신,
잔잔한 초록과 낮은 담, 천천히 흔들리는 나무들이 먼저 인사를 건넸다.

문을 열고 들어가면 가장 먼저 눈에 들어오는 건
정원 쪽으로 시원하게 열려 있는 큰 창이다.
가구는 많지 않은데, 하나하나가 공간을 과하게 채우지 않도록
조금은 숨을 남겨둔 채 놓여 있다.
짐을 풀기도 전에 창가로 걸어가
바닥에 드러누워 내려앉는 햇살을 바라보게 되는 집.

정원으로 나가면 다른 시간대의 금등첨화를 다시 만나게 된다.
돌계단을 따라 내려가면 잔디가 펼쳐지고,
그 앞에 잔잔한 물결이 일렁이는 풀과 자쿠지가 자리한다.
아이들은 이미 신발을 벗어 던지고 잔디 위를 뛰어다니고,
어른들은 테라스 의자에 앉아
‘오늘은 아무것도 하지 않아도 되는 날’이라는 걸
뒤늦게 실감하기 시작한다.

도착한 날의 금등첨화는
무언가를 “해야 하는” 여행이 아니라,
그저 이 집과 정원이 허락하는 속도대로
하루를 맡겨도 괜찮다고 말해주는 장소였다.
        `.trim(),
      },
      en: {
        title: "A Day Entering the Garden — The Day We Arrived at Geumdeungcheomhwa",
        body: `
On the first day, as we turned into the final narrow lane the navigation pointed to,
the view outside the window suddenly went quiet.
At the end of the road stood a white house, and a garden wrapping around it.
Instead of the gray buildings we were used to in the city,
soft greens, low walls, and gently swaying trees greeted us first.

When you open the door and step inside, the first thing you notice
is a wide window opening toward the garden.
There isn’t much furniture, but each piece is placed with intention,
leaving the room space to breathe rather than filling it up.
Before even unpacking, you find yourself walking to the window,
lying down on the floor, and watching the sunlight settle in.

Step out into the garden and Geumdeungcheomhwa appears in a different time zone.
Follow the stone steps down and a lawn spreads out,
with the pool and jacuzzi shimmering softly ahead.
Children kick off their shoes and run across the grass,
while adults sink into terrace chairs and slowly realize,
a little late, that today is a day where doing nothing is allowed.

On the day we arrived, Geumdeungcheomhwa didn’t ask us to “do” a trip.
It simply said it was okay to hand the day over
to the pace this house and garden quietly permit.
        `.trim(),
      },
    },

    {
      id: "g-story-2",
      category: "geum",
      date: "2025.01.20",
      images: ["images/g14.jpg", "images/g15.jpg", "images/g16.jpg", "images/g17.jpg", "images/g18.jpg"],
      ko: {
        title: "밤이 깊어질수록 더 밝아지는 집",
        body: `
해가 서쪽으로 넘어가고
하늘의 색이 서서히 분홍과 남색 사이를 오갈 즈음,
금등첨화는 또 한 번 분위기를 바꾼다.
거실 조명은 조금 더 낮게, 따뜻한 색으로 켜지고,
창 밖 정원에는 작은 조명들이 하나둘 불을 밝힌다.

실내 풀에는 온기가 채워지고,
물 위에 조명이 부서져 잔잔하게 흔들린다.
아이들이 물장구를 치다가 지치면
수건을 둘러쓰고 소파에 기대고,
어른들은 잔을 채워 들고
오늘 있었던 일들을 천천히 꺼내놓는다.
특별한 이벤트가 없어도,
이 공간 자체가 이미 충분한 배경이 되어 주는 밤.

문을 열고 정원으로 나가면
멀리서 들리는 건 오직 바람 소리와
나무 사이로 스치는 풀잎의 마찰음뿐이다.
집 안에서 흘러나오는 음악이
정원을 살짝 감싸 안고,
풀에 비친 빛이 흔들리며
오늘 하루의 마지막 장면을 만들어낸다.

금등첨화의 밤은 화려하지 않지만,
그 조용함이 오히려 호화롭다.
시간이 천천히 흐를수록
‘지금 이 순간’에 더 집중하게 만드는 집.
        `.trim(),
      },
      en: {
        title: "The Deeper the Night, the Brighter the House Feels",
        body: `
As the sun sinks into the west
and the sky slowly drifts between pink and deep navy,
Geumdeungcheomhwa changes its mood once again.
The living room lights dim into a warmer glow,
and small lamps in the garden begin to turn on one by one.

Warmth fills the indoor pool,
and the reflections on the water gently tremble.
When the children grow tired of splashing,
they wrap themselves in towels and lean into the sofa,
while the adults raise their glasses
and slowly unpack the day in quiet conversation.
Even without a special event,
the space itself becomes a perfect backdrop for the night.

Step outside into the garden and what you hear
is only the wind,
and the soft friction of leaves brushing through trees.
Music from inside the house
lightly wraps around the garden,
and the moving light on the grass
creates the final scene of the day.

Geumdeungcheomhwa’s nights are not flashy—
but that calmness feels luxurious.
The slower time moves,
the more it pulls you into “right now.”
        `.trim(),
      },
    },

    {
      id: "g-story-3",
      category: "geum",
      date: "2025.01.20",
      images: ["images/g55.jpg", "images/g56.jpg", "images/g59.jpg", "images/g53.jpg", "images/g06.jpg"],
      ko: {
        title: "정원의 빛이 깨어나는 순간",
        body: `
해가 막 넘어가기 시작할 무렵, 낮게 비추는 조명이 현무암 담벼락을 따뜻하게 비춘다.
금등첨화의 이름이 새겨진 금속 표지판도 그 은은한 빛 속에서 천천히 모습을 드러낸다.
제주의 돌과 금속의 조화는 도착하는 순간부터 이곳만의 분위기를 만들어낸다.

하늘이 파랗게 고요해지는 시간, 건물과 정원이 하나의 형태처럼 이어진다.
창가에서 새어 나오는 노란 조명은 곧 이곳이 따뜻한 이야기들로 채워질 공간임을 알려준다.

넓게 트인 창문 사이로 스며드는 빛과 바람.
고요한 정원의 식물들이 미세하게 흔들리고, 실내의 커튼이 부드럽게 움직인다.
유리창 너머 풍경은 마치 한 장의 사진처럼 담겨 있다.

새벽빛과 저녁빛이 동시에 존재하는 듯한 시간.
멀리 바다를 향해 이어진 지평선과 어두워지는 땅 위에 금등첨화의 조명이 따뜻하게 켜진다.
섬의 하루가 천천히 마무리되고 있다.

푸른 밤하늘 아래 조용히 빛나는 집 한 채.
주변 들녘 속에서 더욱 선명하게 드러나는 이곳의 형태는, 마치 보석 하나가 제주의 밤을 지키는 듯하다.
        `.trim(),
      },
      en: {
        title: "When the Garden Light Wakes Up",
        body: `
Just as the sun begins to dip, low lights warm the basalt stone wall.
The metal plaque engraved with “Geumdeungcheomhwa” slowly reveals itself in the soft glow.
From the moment you arrive, the blend of Jeju stone and metal sets a mood that belongs only to this place.

As the sky turns quietly blue, the building and garden feel like a single shape.
The yellow light leaking from the windows hints
that this is a space meant to be filled with warm stories.

Light and breeze slip through the wide-open windows.
The plants in the quiet garden sway almost imperceptibly,
and the curtains inside move gently.
Beyond the glass, the view frames itself like a photograph.

There is a moment when dawn light and evening light seem to exist together.
A horizon stretching toward the sea,
the land growing darker,
and the lights of Geumdeungcheomhwa turning warm—
the island’s day is slowly coming to a close.

A single house shining quietly under a deep blue night sky.
Its outline stands even clearer among the surrounding fields,
as if a jewel is keeping watch over Jeju’s night.
        `.trim(),
      },
    },

    {
      id: "g-story-4",
      category: "geum",
      date: "2025.02.01",
      images: ["images/g51.jpg", "images/g52.jpg", "images/g54.jpg", "images/g60.jpg", "images/g58.jpg"],
      ko: {
        title: "달빛이 머무는 정원의 밤",
        body: `
집 안의 불을 하나둘 끄고,
정원 쪽 창만 남겨둔 채 밖으로 나와 본다.
낮 동안 햇빛을 머금었던 나무와 풀들이
달빛 아래에서 조금 다른 색으로 빛난다.
바람은 거의 없고, 대신 공기 속에
조용한 온기가 남아 있다.

테라스 끝에 서서 집을 바라보면
금등첨화의 곡선형 외벽과 큰 창들이
하나의 긴 조명처럼 정원을 감싸 안는다.
창 안쪽으로는 아직 정리되지 않은 컵과 책,
느긋하게 늘어진 이불의 주름까지
오늘 하루의 시간을 그대로 보여준다.

고개를 들어 올리면, 집 너머로 둥근 달이 떠 있다.
돌담 위로 드리운 나무의 그림자와
정원 바닥을 따라 이어진 조명의 라인이
서로 겹치며 작은 패턴을 만든다.
아무 말도 하지 않아도 좋은,
그림만 감상하는 밤의 전시회 같다.

멀리서 바다 쪽 풍력발전기의 불빛이 깜빡이고,
섬의 어두운 들판 사이에서
금등첨화만 살짝 더 밝게 떠 있는 듯하다.
하루를 마무리하며 마지막으로 걷는 이 짧은 산책이,
이 집에서 보낸 시간 전체를
조용히 감싸 안아주는 의식처럼 느껴진다.
        `.trim(),
      },
      en: {
        title: "A Garden Night Where Moonlight Lingers",
        body: `
One by one, we turn off the lights inside,
leaving only the garden-side window lit, and step outside.
Trees and grass that held sunlight all day
shine in slightly different colors under the moon.
There is almost no wind—
only a quiet warmth left in the air.

Standing at the edge of the terrace and looking back,
the curved white walls and large windows of Geumdeungcheomhwa
wrap the garden like one long line of light.
Inside the window: cups and books not yet put away,
and the relaxed folds of a blanket—
the day’s time still visible as it is.

Lift your head and a round moon floats above the house.
Shadows of trees cast over the stone wall
and the lines of light along the garden floor
overlap into small patterns.
A night exhibition where it’s okay to say nothing—
just to look.

Far away, the lights of wind turbines blink toward the sea,
and among Jeju’s dark fields
Geumdeungcheomhwa seems to hover just a little brighter.
This short final walk of the day
feels like a small ritual,
quietly holding everything we lived in this house.
        `.trim(),
      },
    },

    {
      id: "j-story-1",
      category: "jeoji",
      date: "2025.01.15",
      images: ["images/j01.jpg", "images/j05.jpg", "images/j04.jpg", "images/j06.jpg", "images/j06.jpg"],
      ko: {
        title: "저지리의 아침, 창을 열면 들어오는 것들",
        body: `
저지맨션의 아침은
알람 소리가 아니라 빛과 공기가 깨워준다.
침실 커튼 사이로 들어오는 부드러운 햇살,
창문을 조금만 열어도 느껴지는
조금은 서늘하고 조금은 달콤한 제주 서쪽의 공기.

부엌에서는 커피가 내려가는 소리가 들리고,
나무 테이블 위에는 간단한 빵과 과일,
그리고 전날 근처 마트에서 사 온 귤 몇 알이 놓인다.
문을 열고 테라스로 나가면
집을 둘러싼 귤나무와 후박나무들이
‘여기는 여행지이기도 하지만,
잠깐의 집이기도 하다’고 말하는 듯하다.

멀리 바다의 수평선이 살짝 보이는 날도 있고,
안개가 내려와 마을을 부드럽게 감싸는 날도 있다.
어떤 날씨든 이곳에서의 아침은
서두름이 아닌 여유로 기억된다.
오늘 어디를 갈지, 무엇을 먹을지보다
“지금 이 순간 여기 앉아 있는 것”이
더 중요한 하루의 시작.
        `.trim(),
      },
      en: {
        title: "A Jeoji Morning — What Comes In When You Open the Window",
        body: `
Mornings at Jeoji Mansion
are not awakened by an alarm, but by light and air.
Soft sunlight slips through the bedroom curtains,
and even opening the window just a little
brings in Jeju’s western air—slightly cool, slightly sweet.

From the kitchen comes the sound of coffee dripping.
On the wooden table: a simple bread and fruit,
and a few tangerines bought at a nearby market the day before.
Open the door and step onto the terrace,
and the tangerine trees and camphor trees surrounding the house
seem to say,
“This is a travel destination, yes—
but it is also a small home for a while.”

Some days you can faintly see the sea’s horizon in the distance.
Other days, fog comes down and softly wraps the village.
Whatever the weather, mornings here
are remembered as ease, not rush.
More important than where to go or what to eat today
is simply “being seated here, in this moment”—
the true beginning of the day.
        `.trim(),
      },
    },

    {
      id: "j-story-2",
      category: "jeoji",
      date: "2025.01.25",
      images: ["images/j14.jpg", "images/j15.jpg", "images/j16.jpg", "images/j17.jpg", "images/j18.jpg"],
      ko: {
        title: "노을이 머무는 테라스에서 보내는 저녁",
        body: `
해가 서쪽으로 기울기 시작하면
저지맨션의 테라스는 자연스럽게
가족과 친구들이 모이는 거실이 된다.
주방에서 간단한 안주를 준비해 들고 나와
테이블 위에 올려두고,
잔을 하나씩 나눠 가진다.

하늘은 주황, 분홍, 보랏빛을 번갈아가며 보여주고,
정원과 나무들의 실루엣이
점점 더 짙은 색으로 바뀐다.
멀리서 들려오는 차 소리와
가끔 스쳐지나가는 바람 소리,
그리고 테이블 위를 오가는 대화만이
이 저녁의 배경음이 된다.

몸을 조금 뒤로 기대면
집의 외관과 테라스 조명이 한 화면에 들어온다.
마치 유럽 시골 마을 어디쯤에 있는 작은 저택에
잠시 머무는 사람처럼,
현실과 여행 사이의 경계가 흐릿해지는 순간이다.

노을이 완전히 사라진 뒤에도
이야기는 쉽게 끝나지 않는다.
오늘 다녀온 곳에 대한 이야기,
내일은 어디를 갈지에 대한 계획,
그리고 평소에는 하지 못했던 진짜 속마음까지.
저지맨션의 밤은 그렇게,
천천히 깊어져 간다.
        `.trim(),
      },
      en: {
        title: "An Evening on the Terrace Where Sunset Stays",
        body: `
As the sun begins to tilt toward the west,
the terrace at Jeoji Mansion naturally becomes
a living room where family and friends gather.
You bring out a few simple snacks from the kitchen,
set them on the table,
and share glasses one by one.

The sky moves through orange, pink, and violet,
while the silhouettes of the garden and trees
grow darker and richer.
In the distance, the occasional sound of a car,
a breeze passing by now and then,
and the conversations traveling across the table—
these become the soundtrack of the evening.

Lean back slightly,
and the house’s exterior and terrace lights fit into one frame.
For a moment, it feels like staying at a small estate
somewhere in the European countryside,
where the boundary between reality and travel turns soft and blurry.

Even after the sunset disappears completely,
the story doesn’t end easily.
Talk about where you went today,
plans for tomorrow,
and even honest feelings you don’t usually say out loud.
That is how Jeoji Mansion’s night
slowly grows deeper.
        `.trim(),
      },
    },
  ],
};


// story-detail.js (FINAL)
// - 본문은 STORIES_DATA에서 읽어서 렌더
// - 절대 applyTranslations()를 다시 호출하지 않음 (로딩 덮어쓰기 방지)

function getLang() {
  return localStorage.getItem("siteLang") || "ko";
}

function getStoryIdFromUrl() {
  return new URLSearchParams(location.search).get("id");
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderStoryDetail() {
  const container = document.getElementById("story-detail");
  if (!container) return;

  // 혹시 남아있어도 방어
  container.removeAttribute("data-i18n");

  const loading = document.getElementById("story-loading");
  if (loading) loading.remove();

  const data = window.STORIES_DATA;
  if (!data || !Array.isArray(data.STORIES)) {
    container.innerHTML = `<p style="padding:16px;">Missing STORIES_DATA. (story-data.js not loaded)</p>`;
    return;
  }

  const lang = getLang();
  const id = getStoryIdFromUrl();
  if (!id) {
    container.innerHTML = `<p style="padding:16px;">Missing id. Example: <code>story-detail.html?id=g-story-2</code></p>`;
    return;
  }

  const story = data.STORIES.find(s => s.id === id);
  if (!story) {
    container.innerHTML = `<p style="padding:16px;">Story not found: <b>${esc(id)}</b></p>`;
    return;
  }

  const pack = (lang === "en" ? story.en : story.ko) || story.ko;
  const catLabel = data.CAT_LABEL?.[lang]?.[story.category] || "";

  const paragraphs = (pack.body || "").split("\n\n");
  let bodyHtml = "";

  paragraphs.forEach((raw, idx) => {
    bodyHtml += `<p>${esc(raw).replace(/\n/g, "<br>")}</p>`;
    const imgIndex = idx + 1; // 1~4
    if (story.images?.[imgIndex]) {
      bodyHtml += `
        <figure class="story-detail-photo">
          <img src="${story.images[imgIndex]}" alt="${esc(pack.title)} Photo ${imgIndex + 1}">
        </figure>
      `;
    }
  });

  container.innerHTML = `
    <header class="story-detail-header">
      <div class="story-detail-meta">
        <span>${esc(catLabel)}</span>
        <span class="dot">·</span>
        <span>${esc(story.date)}</span>
      </div>
      <h1>${esc(pack.title)}</h1>
    </header>

    <figure class="story-detail-hero">
      <img src="${esc(story.images?.[0] || "")}" alt="${esc(pack.title)}">
    </figure>

    <section class="story-detail-body">
      ${bodyHtml}
    </section>
  `;
}

document.addEventListener("DOMContentLoaded", renderStoryDetail);
window.addEventListener("siteLangChanged", renderStoryDetail);
window.addEventListener("storage", (e) => {
  if (e.key === "siteLang") renderStoryDetail();
});


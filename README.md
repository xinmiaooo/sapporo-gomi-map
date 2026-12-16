# 札幌市ごみ収集日マップ

地図で場所をタップすると、札幌市の家庭ごみの「今日・明日」の収集が分かるWebGIS。

公開中: https://xinmiaooo.github.io/sapporo-gomi-map/

- 地図: MapLibre GL JS v6 ＋ OpenFreeMap Liberty スタイル（APIキー不要。地名ラベルは日本語表示に差し替え）
- アプリ: SvelteKit 3 ＋ TailwindCSS ＋ TypeScript（strict）
- 配信: GitHub Pages（静的サイト）

## 機能

- 地図をタップすると、その地点の地区と「今日・明日」の収集を、画面下のシートに表示する
  - シートは取っ手のドラッグ・タップ・キーボードで、詳細と1行の要約を切り替えられる
- 地区が分かれる丁目では、地区ごとの条件（「行啓通の北側のみ」など）を表示する
- 市の定義から地区を特定できない場所は灰色で表示し、市の公式ページへ案内する
- 初回に免責事項を表示する。タイトル欄の「i」ボタンから、いつでも見直せる
- 選んだ地点はURL（`?at=緯度,経度`）に残るので、共有・再表示できる

## 開発

```bash
bun install
bun run dev
bun run test     # Vitest
bun run check    # svelte-check（型）
bun run lint     # prettier + eslint
```

パッケージマネージャはbunを使う（MIERUNE技術標準はpnpmだが、プロジェクトの決定でbunにした）。`bunfig.toml`で検疫期間7日（`minimumReleaseAge = 604800`）を設定している。

## 公開

`main`へのプッシュで、GitHub Actions（`.github/workflows/pages.yml`）がlint・型チェック・テスト・依存の脆弱性監査を通したあと、静的サイトをGitHub Pagesに公開します。

手元でPagesと同じ静的ビルド（`build/`）を作る場合:

```bash
DEPLOY_TARGET=github-pages BASE_PATH=/sapporo-gomi-map bun run build
```

## データの作り方

生成物は`src/lib/generated/`にコミットする。年度更新（毎年10月）のときは作り直す。

```bash
bun run data            # 下の3つをまとめて実行
bun run data:calendar   # CKANから収集日CSVと種別表を取得 → JSON
bun run data:boundaries # e-Stat小地域境界（2020年国勢調査）を.cache/に取得
bun run data:areas      # 町丁目→地区のルールを当てて46地区のポリゴンを作る
bun run data:check      # ルールの検証だけ（区ごとにエラーを表示）
```

### 地区ポリゴンについて

市は地区の境界をGISデータで公開していない。`data/area-rules/*.ts`に、市の区別ページ（「南4条〜…西7丁目」など）をe-Statの町丁名に当てはめるルールを書いている。

- どのルールにも当たらない町丁、複数の地区に完全に当たる町丁があると、生成はエラーで止まる
- 通りや番地で地区が分かれる丁目は`partial`ルールで表す。地図上は便宜的に番号の小さい地区に塗るが、タップすると候補の地区をすべて表示する（`split-blocks.geojson`）
- 市の定義に載っていない町（公園・山林・一部の番地）は`excluded`にし、地図上は灰色で「特定できない」と表示する（`unresolved.geojson`）

### コード`0`

収集日CSVに、市の種別表にないコード`0`が12〜4月だけ出てくる。冬期の枝・葉・草の収集休止と推定し、「収集なし」として扱う（`src/lib/domain/categories.ts`の`NO_COLLECTION_CODES`）。それ以外の未知のコードが出てきたら、生成はエラーで止まる。

## 出典

- 札幌市家庭ごみ収集日カレンダー（札幌市、DATA-SMART CITY SAPPORO）CC BY 4.0
- 政府統計の総合窓口（e-Stat）国勢調査 小地域境界データ（2020年）を加工して作成
- 背景地図: OpenFreeMap（© OpenMapTiles、© OpenStreetMap contributors）

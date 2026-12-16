# 札幌市ごみ収集日マップ

地図で場所を選ぶと、札幌市の家庭ごみ収集日が分かるWebGIS。収集日をAIに渡す機能（ICS購読・MCPサーバー）付き。

- 地図: MapLibre GL JS v6 ＋ OpenFreeMap Liberty スタイル（APIキー不要。地名ラベルは日本語表示に差し替え）
- アプリ: SvelteKit 3 ＋ TailwindCSS ＋ TypeScript（strict）
- 配信:
  - **GitHub Pages**（公開中）: https://xinmiaooo.github.io/sapporo-gomi-map/ 。静的サイトなので`/mcp`はありません
  - Cloudflare Workers（adapter-cloudflare）: `/mcp`を含めて配信する場合

## 機能

| 機能                                                                                                         | 場所                           |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| 地図をクリックすると、その地点の地区の「今日・明日」の収集を表示。地区が分かれる丁目では地区ごとの条件も表示 | `/`                            |
| 地区ごとのICSフィード（Googleカレンダーの「URLで追加」用）                                                   | `/calendar/{areaId}.ics`       |
| 地区ごとの収集日JSON                                                                                         | `/data/schedule/{areaId}.json` |
| MCPサーバー（Streamable HTTP・ステートレス・認証なし・読み取り専用）                                         | `/mcp`                         |

MCPのツール: `find_area(lat, lng)`, `get_collections(area_id, from?, to?)`, `list_areas()`, `list_categories()`

## 開発

```bash
bun install
bun run dev
bun run test     # Vitest（ユニット＋MCP結合テスト）
bun run check    # svelte-check（型）
bun run lint     # prettier + eslint
bun run build
```

パッケージマネージャはbunを使う（MIERUNE技術標準はpnpmだが、プロジェクトの決定でbunにした）。`bunfig.toml`で検疫期間7日（`minimumReleaseAge = 604800`）を設定している。

## 公開

`main`へのプッシュで、GitHub Actions（`.github/workflows/pages.yml`）がlint・型チェック・テスト・依存の脆弱性監査を通したあと、静的サイトをGitHub Pagesに公開します。

```bash
DEPLOY_TARGET=github-pages BASE_PATH=/sapporo-gomi-map bun run build   # Pagesと同じ静的ビルド（build/）
bun run build                                                          # Cloudflare Workers向け（/mcpあり）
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
- 通りや番地で地区が分かれる丁目は`partial`ルールで表す。地図上は便宜的に番号の小さい地区に塗るが、クリックすると候補の地区をすべて表示する（`split-blocks.geojson`）
- 市の定義に載っていない町（公園・山林・一部の番地）は`excluded`にし、地図上は灰色で「特定できない」と表示する（`unresolved.geojson`）

### コード`0`

収集日CSVに、市の種別表にないコード`0`が12〜4月だけ出てくる。冬期の枝・葉・草の収集休止と推定し、「収集なし」として扱う（`src/lib/domain/categories.ts`の`NO_COLLECTION_CODES`）。それ以外の未知のコードが出てきたら、生成はエラーで止まる。

## 出典

- 札幌市家庭ごみ収集日カレンダー（札幌市、DATA-SMART CITY SAPPORO）CC BY 4.0
- 政府統計の総合窓口（e-Stat）国勢調査 小地域境界データ（2020年）を加工して作成
- 背景地図: OpenFreeMap（© OpenMapTiles、© OpenStreetMap contributors）
- 国土地理院 住所検索API

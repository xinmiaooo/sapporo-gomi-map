# 札幌市ごみ収集日マップ

地図で場所をタップすると、札幌市の家庭ごみの「今日・明日」の収集が分かるWebGIS。

スマホでの利用を主に想定したモバイル対応のデザインで、PCのブラウザでも使える。

https://xinmiaooo.github.io/sapporo-gomi-map/

## 免責事項

- このサイトは**札幌市の公式サービスではありません**。札幌市のオープンデータをもとに個人が作成したものです。
- 収集日は市のオープンデータをもとに表示しています。臨時の変更（大雪・災害など）は反映されません。
- 地区の境界は町丁目単位で推定したものです。通りや番地で地区が分かれる場所や境界付近では、実際と異なることがあります。
- ごみを出す前に、必ず[札幌市の公式ページ](https://www.city.sapporo.jp/s066/18477.html)で確認してください。
- このサイトの利用によって生じた損害について、作成者は責任を負いません。

## 開発

```bash
bun install
bun run dev
bun run test     # Vitest
bun run check    # svelte-check（型）
bun run lint     # prettier + eslint
```

## 公開

`main`へのプッシュで、GitHub Actions（`.github/workflows/pages.yml`）がlint・型チェック・テスト・依存の脆弱性監査を通したあと、静的サイトをGitHub Pagesに公開します。

手元でPagesと同じ静的ビルド（`build/`）を作る場合:

```bash
BASE_PATH=/sapporo-gomi-map bun run build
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

`data/area-rules/*.ts`に、市の区別ページ（「南4条〜…西7丁目」など）をe-Statの町丁名に当てはめるルールを書いている。

- どのルールにも当たらない町丁、複数の地区に完全に当たる町丁があると、生成はエラーで止まる
- 通りや番地で地区が分かれる丁目は`partial`ルールで表す。地図上は便宜的に番号の小さい地区に塗るが、タップすると候補の地区をすべて表示する（`split-blocks.geojson`）
- 市の定義に載っていない町（公園・山林・一部の番地）は`excluded`にし、地図上は灰色で「特定できない」と表示する（`unresolved.geojson`）

### コード`0`

収集日CSVに、市の種別表にないコード`0`が12〜4月だけ出てくる。冬期の枝・葉・草の収集休止と推定し、「収集なし」として扱う（`src/lib/domain/categories.ts`の`NO_COLLECTION_CODES`）。それ以外の未知のコードが出てきたら、生成はエラーで止まる。

## 出典

- [札幌市家庭ごみ収集日カレンダー](https://ckan.pf-sapporo.jp/dataset/garbage_collection_calendar)（札幌市、DATA-SMART CITY SAPPORO）[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)
- [政府統計の総合窓口（e-Stat）国勢調査 小地域境界データ（2020年）](https://www.e-stat.go.jp/gis/statmap-search?page=1&type=2&aggregateUnitForBoundary=A&toukeiCode=00200521&toukeiYear=2020&serveyId=A002005212020)を加工して作成
- 背景地図: [OpenFreeMap](https://openfreemap.org)（[© OpenMapTiles](https://www.openmaptiles.org/)、[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)）

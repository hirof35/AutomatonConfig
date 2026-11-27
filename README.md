#FiniteAutomaton（決定性有限オートマトン / DFA）
​TypeScript で実装した決定性有限オートマトン（DFA）の汎用クラスです。状態遷移のステップ実行・一括評価、およびコンソールへの実行ログ出力に対応しています。
​特徴
​構成の事前検証（validateConfig）: 初期状態や受理状態が状態集合（states）に存在しない場合、インスタンス生成時に例外をスローします。
​入力・遷移の厳格なチェック（step）: 定義されていない入力シンボルや、現在の状態から未定義の遷移が呼ばれた場合にエラーを検知します。
​1ステップ実行と一括実行: step() で遷移履歴を取得しつつ1文字ずつ進められ、run() で入力列全体の受理／拒否判定を行えます。
​ログ出力の切り替え: run(inputs, verbose) の第2引数で、ステップごとの遷移ログの出力有無を制御できます。
​型定義と API
​型定義
type State = string;
type InputSymbol = string;

interface AutomatonConfig {
  states: State[];
  alphabet: InputSymbol[];
  initialState: State;
  acceptStates: Set<State>;
  // (現在の状態, 入力シンボル) -> 次の状態
  transitions: Record<State, Record<InputSymbol, State>>;
}
FiniteAutomaton メソッド
メソッド 引数 戻り値 概要
constructor config: AutomatonConfig FiniteAutomaton オートマトンを初期化し、構成を検証します。
reset() なし void 現在の状態を initialState に戻します。
step(symbol) symbol: InputSymbol { from: State; input: InputSymbol; to: State } 1シンボル分の状態遷移を実行し、遷移前・入力・遷移後を返します。
run(inputs, verbose?) inputs: InputSymbol[], verbose?: boolean（既定値 true） boolean 状態をリセットしてから入力列を順次処理し、最終状態が受理状態なら true を返します。
使用例
​「0 と 1 のうち、1 が偶数個含まれる文字列」を受理する DFA の例です。
const evenOnesAutomaton = new FiniteAutomaton({
  states: ["EVEN", "ODD"],
  alphabet: ["0", "1"],
  initialState: "EVEN",
  acceptStates: new Set(["EVEN"]),
  transitions: {
    EVEN: {
      "0": "EVEN",
      "1": "ODD",
    },
    ODD: {
      "0": "ODD",
      "1": "EVEN",
    },
  },
});

evenOnesAutomaton.run(["1", "0", "1", "1"]); // 1が3個 -> ODD (REJECTED / false)
evenOnesAutomaton.run(["1", "1", "0", "1", "1"]); // 1が4個 -> EVEN (ACCEPTED / true)
注意点・拡張のヒント
​空文字列（""）の判定: 初期状態が受理状態（例：EVEN）であれば、run([]) を呼ぶことで空文字列（長さ0の入力列）に対する受理判定が可能です。
​状態名が空文字 "" の場合の挙動: step() 内の if (!nextState) は空文字 "" を falsy とみなすため、状態名に空文字を使わない設計が安全です（存在チェックには nextState === undefined を使う形に拡張することもできます）。
​応用例: 自動販売機の投入金額・商品選択フロー、通信プロトコルの状態管理、簡易的な字句解析（トークン判定）などにそのまま応用できます。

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

class FiniteAutomaton {
  private currentState: State;

  constructor(private readonly config: AutomatonConfig) {
    this.currentState = config.initialState;
    this.validateConfig();
  }

  private validateConfig(): void {
    if (!this.config.states.includes(this.config.initialState)) {
      throw new Error(`初期状態 "${this.config.initialState}" が状態集合に含まれていません。`);
    }
    for (const accept of this.config.acceptStates) {
      if (!this.config.states.includes(accept)) {
        throw new Error(`受理状態 "${accept}" が状態集合に含まれていません。`);
      }
    }
  }

  public reset(): void {
    this.currentState = this.config.initialState;
  }

  public step(symbol: InputSymbol): { from: State; input: InputSymbol; to: State } {
    if (!this.config.alphabet.includes(symbol)) {
      throw new Error(`未定義の入力シンボルです: "${symbol}"`);
    }

    const stateTransitions = this.config.transitions[this.currentState];
    const nextState = stateTransitions?.[symbol];

    if (!nextState) {
      throw new Error(`状態 "${this.currentState}" で入力 "${symbol}" に対する遷移が定義されていません。`);
    }

    const record = {
      from: this.currentState,
      input: symbol,
      to: nextState,
    };

    this.currentState = nextState;
    return record;
  }

  public run(inputs: InputSymbol[], verbose = true): boolean {
    this.reset();

    if (verbose) {
      console.log(`=== オートマトン実行開始 ===`);
      console.log(`初期状態: ${this.currentState}`);
      console.log(`入力列: [${inputs.join(", ")}]`);
      console.log(`受理状態: {${Array.from(this.config.acceptStates).join(", ")}}`);
      console.log("----------------------------------------");
    }

    inputs.forEach((symbol, index) => {
      const { from, input, to } = this.step(symbol);
      if (verbose) {
        const mark = this.config.acceptStates.has(to) ? " (受理状態)" : "";
        console.log(`Step ${index + 1}: [${from}] --(${input})--> [${to}]${mark}`);
      }
    });

    const isAccepted = this.config.acceptStates.has(this.currentState);

    if (verbose) {
      console.log("----------------------------------------");
      console.log(`最終状態: ${this.currentState}`);
      console.log(`判定結果: ${isAccepted ? "ACCEPTED（受理）" : "REJECTED（拒否）"}`);
      console.log(`========================================\n`);
    }

    return isAccepted;
  }
}

// --- 使用例: 「0 と 1 のうち、1 が偶数個含まれる文字列」を受理する DFA ---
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

// テスト実行
evenOnesAutomaton.run(["1", "0", "1", "1"]); // 1が3個 -> ODD (REJECTED)
evenOnesAutomaton.run(["1", "1", "0", "1", "1"]); // 1が4個 -> EVEN (ACCEPTED)

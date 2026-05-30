/**
 * HarmonyOS Codegen Calculator Demo
 * 基于 React Native Codegen + HarmonyOS TurboModule 实现的简易计算器
 */

import React, {useState} from 'react';
import {
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

import {Colors} from 'react-native/Libraries/NewAppScreen';

type Operator = '+' | '-' | '×' | '÷' | null;

// 在非 Harmony 平台上的 mock 实现，方便开发调试
const mockCalc = {
  add: (a: number, b: number) => a + b,
  subtract: (a: number, b: number) => a - b,
  multiply: (a: number, b: number) => a * b,
  divide: async (a: number, b: number): Promise<number> => {
    if (b === 0) {
      throw new Error('除数不能为零');
    }
    return a / b;
  },
};

function App(): JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  const [display, setDisplay] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [waitingForSecond, setWaitingForSecond] = useState(false);
  const [expression, setExpression] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isHarmony = (Platform.OS as string) === 'harmony';

  const getCalcModule = () => {
    if (isHarmony) {
      return require('./src/specs/NativeMyApp').default;
    }
    return {
      add: mockCalc.add,
      subtract: mockCalc.subtract,
      multiply: mockCalc.multiply,
      divide: mockCalc.divide,
    };
  };

  const handleNumber = (num: string) => {
    setError(null);
    if (waitingForSecond) {
      setDisplay(num);
      setWaitingForSecond(false);
    } else {
      setDisplay(prev => (prev === '0' ? num : prev + num));
    }
  };

  const handleDecimal = () => {
    setError(null);
    if (waitingForSecond) {
      setDisplay('0.');
      setWaitingForSecond(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(prev => prev + '.');
    }
  };

  const handleOperator = (op: Operator) => {
    setError(null);
    const current = parseFloat(display);
    setFirstOperand(current);
    setOperator(op);
    setWaitingForSecond(true);
    setExpression(`${display} ${op}`);
  };

  const handleEquals = async () => {
    if (operator === null || firstOperand === null) {
      return;
    }
    const second = parseFloat(display);
    const calc = getCalcModule();
    setExpression(`${firstOperand} ${operator} ${second} =`);

    try {
      let result: number;
      switch (operator) {
        case '+':
          result = calc.add(firstOperand, second);
          break;
        case '-':
          result = calc.subtract(firstOperand, second);
          break;
        case '×':
          result = calc.multiply(firstOperand, second);
          break;
        case '÷':
          result = await calc.divide(firstOperand, second);
          break;
        default:
          return;
      }

      // 避免浮点精度问题
      const formatted =
        Number.isInteger(result)
          ? String(result)
          : parseFloat(result.toFixed(10)).toString();

      setDisplay(formatted);
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecond(false);
    } catch (e: any) {
      setError(e?.message ?? '计算出错');
      setDisplay('Error');
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecond(false);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecond(false);
    setExpression('');
    setError(null);
  };

  const handleToggleSign = () => {
    setDisplay(prev =>
      prev.startsWith('-') ? prev.slice(1) : prev === '0' ? '0' : '-' + prev,
    );
  };

  const handlePercent = () => {
    setDisplay(prev => String(parseFloat(prev) / 100));
  };

  const handleBackspace = () => {
    setError(null);
    setDisplay(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const bg = isDarkMode ? Colors.darker : Colors.lighter;
  const calcBg = isDarkMode ? '#1c1c1e' : '#f2f2f7';

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: bg}]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={bg}
      />
      <View style={[styles.container, {backgroundColor: calcBg}]}>
        {/* 标题 */}
        <Text style={[styles.title, {color: isDarkMode ? '#fff' : '#000'}]}>
          HarmonyOS Codegen 计算器
        </Text>
        <Text style={styles.subtitle}>
          {isHarmony ? '✅ 运行于 HarmonyOS TurboModule' : '🔧 Mock 模式（非 Harmony 平台）'}
        </Text>

        <Text style={styles.subtitle}>
          运行平台: <Text style={styles.subtitle}>{Platform.OS}</Text>
        </Text>
        <Text style={styles.subtitle}>
          系统版本: <Text style={styles.subtitle}>{Platform.Version}</Text>
        </Text>

        {/* 显示区 */}
        <View style={styles.displayContainer}>
          <Text style={styles.expressionText} numberOfLines={1}>
            {expression}
          </Text>
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <Text
              style={styles.displayText}
              numberOfLines={1}
              adjustsFontSizeToFit>
              {display}
            </Text>
          )}
        </View>

        {/* 按键区 */}
        <View style={styles.keypad}>
          {/* 行 1 */}
          <View style={styles.row}>
            <CalcButton label="AC" onPress={handleClear} type="function" />
            <CalcButton label="+/-" onPress={handleToggleSign} type="function" />
            <CalcButton label="%" onPress={handlePercent} type="function" />
            <CalcButton
              label="÷"
              onPress={() => handleOperator('÷')}
              type="operator"
              active={operator === '÷' && waitingForSecond}
            />
          </View>
          {/* 行 2 */}
          <View style={styles.row}>
            <CalcButton label="7" onPress={() => handleNumber('7')} />
            <CalcButton label="8" onPress={() => handleNumber('8')} />
            <CalcButton label="9" onPress={() => handleNumber('9')} />
            <CalcButton
              label="×"
              onPress={() => handleOperator('×')}
              type="operator"
              active={operator === '×' && waitingForSecond}
            />
          </View>
          {/* 行 3 */}
          <View style={styles.row}>
            <CalcButton label="4" onPress={() => handleNumber('4')} />
            <CalcButton label="5" onPress={() => handleNumber('5')} />
            <CalcButton label="6" onPress={() => handleNumber('6')} />
            <CalcButton
              label="-"
              onPress={() => handleOperator('-')}
              type="operator"
              active={operator === '-' && waitingForSecond}
            />
          </View>
          {/* 行 4 */}
          <View style={styles.row}>
            <CalcButton label="1" onPress={() => handleNumber('1')} />
            <CalcButton label="2" onPress={() => handleNumber('2')} />
            <CalcButton label="3" onPress={() => handleNumber('3')} />
            <CalcButton
              label="+"
              onPress={() => handleOperator('+')}
              type="operator"
              active={operator === '+' && waitingForSecond}
            />
          </View>
          {/* 行 5 */}
          <View style={styles.row}>
            <CalcButton label="⌫" onPress={handleBackspace} type="function" />
            <CalcButton label="0" onPress={() => handleNumber('0')} />
            <CalcButton label="." onPress={handleDecimal} />
            <CalcButton label="=" onPress={handleEquals} type="equals" />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── CalcButton ───────────────────────────────────────────────────────────────

type ButtonType = 'number' | 'operator' | 'function' | 'equals';

interface CalcButtonProps {
  label: string;
  onPress: () => void;
  type?: ButtonType;
  active?: boolean;
}

function CalcButton({
  label,
  onPress,
  type = 'number',
  active = false,
}: CalcButtonProps): JSX.Element {
  const bgColor = active
    ? '#fff'
    : type === 'operator'
    ? '#ff9f0a'
    : type === 'equals'
    ? '#30d158'
    : type === 'function'
    ? '#636366'
    : '#48484a';

  const textColor = active ? '#ff9f0a' : '#fff';

  return (
    <TouchableOpacity
      style={[styles.button, {backgroundColor: bgColor}]}
      onPress={onPress}
      activeOpacity={0.7}>
      <Text style={[styles.buttonText, {color: textColor}]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const BUTTON_SIZE = 76;
const BUTTON_MARGIN = 6;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#8e8e93',
    textAlign: 'center',
    marginBottom: 12,
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingBottom: 12,
  },
  expressionText: {
    fontSize: 18,
    color: '#8e8e93',
    marginBottom: 4,
  },
  displayText: {
    fontSize: 64,
    fontWeight: '300',
    color: '#fff',
  },
  errorText: {
    fontSize: 32,
    color: '#ff453a',
  },
  keypad: {
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: BUTTON_MARGIN,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    margin: BUTTON_MARGIN / 2,
  },
  buttonText: {
    fontSize: 28,
    fontWeight: '400',
  },
});

export default App;

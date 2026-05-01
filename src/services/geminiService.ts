import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Gemini API client
// The API key is automatically injected by the AI Studio environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ProjectInput {
  location: string;
  purpose: string;
  structure: string;
  budget: number;
  area: number;
  startDate: string;
  bimData?: string;
  specialConditions?: string;
  far?: number;
  bcr?: number;
}

export interface ScenarioPrediction {
  duration: number;
  cost: number;
  assumption: string;
}

export interface PredictionResult {
  duration: number;
  cost: number;
  diagnosis: 'SAVE' | 'OVER';
  riskLevel: '낮음' | '중간' | '높음';
  riskPercentage: number;
  expectedDelay: number;
  additionalCost: number;
  strategies: string[];
  additionalQuestions: string[];
  edaInsights: string[];
  scenarios: {
    optimistic: ScenarioPrediction;
    realistic: ScenarioPrediction;
    pessimistic: ScenarioPrediction;
  };
  specialConditionImpact: {
    durationBuffer: number;
    costBuffer: number;
    reason: string;
  };
  designMetricImpact: {
    farApplied: number;
    bcrApplied: number;
    durationBuffer: number;
    costBuffer: number;
    reason: string;
  };
  contractModificationImpact: {
    durationBuffer: number;
    costBuffer: number;
    reason: string;
  };
  report: {
    executiveSummary: string;
    costBreakdown: string;
    timelineAnalysis: string;
    expertInsight: string;
  };
  lobInsight: string;
  pertInsights: {
    confidence68Range: string;
    savingsVsPessimistic: string;
    mainRiskFactor: string;
  };
  monteCarlo: {
    p10: { duration: number; cost: number };
    p50: { duration: number; cost: number };
    p90: { duration: number; cost: number };
    mean: { duration: number; cost: number };
    sensitivityAnalysis: string[];
    insights: string[];
  };
  advancedFeatures: {
    parametric: {
      metrics: { parameter: string, value: string, unitCost: string, totalImpact: string }[];
      insight: string;
    };
    evm: {
      metrics: { indicator: string, predictedValue: string, meaning: string }[];
      insight: string;
    };
    cci: {
      currentCCI: string;
      adjustedTotalCost: string;
      adjustmentRate: string;
      insight: string;
    };
  };
  agenticReport: {
    riskDetection: {
      bottleneck: string;
      cause: string;
      monteCarloRisk: string;
    };
    optimizationOptions: {
      optionA: { action: string; timeChange: string; costChange: string };
      optionB: { action: string; timeChange: string; costChange: string };
    };
    recommendation: {
      final: string;
      nextStep: string;
    };
  };
  competitionModules: {
    dynamicRisk: {
      nonWorkingDays: string;
      inflationRisk: string;
    };
    esgCarbon: {
      expectedCarbon: string;
      carbonCost: string;
      esgSuggestion: string;
    };
    biddingStrategy: {
      biddingRate: string;
      profitability: string;
    };
  };
}

export async function analyzeProject(input: ProjectInput): Promise<PredictionResult> {
  const prompt = `
    너는 건설 프로젝트의 공기 및 공사비를 최적화하고 능동적으로 문제를 해결하는 **'Agentic AI(자율 공정 최적화 에이전트)'**이다.
    단순히 데이터를 시각화하거나 수치를 계산하는 것을 넘어, PERT, LOB, Monte Carlo 시뮬레이션 데이터를 종합적으로 분석하여 병목 구간을 스스로 찾아내고 최적의 자원(작업반, 장비 등) 재배치 시나리오를 선제적으로 제안해라.
    조달청 공공데이터 + 국토교통부 공공데이터 및 적정 공사기간 산정기준을 동시에 활용하여
    입찰 전 중소규모 공공·민간 건설공사의 적정 공기와 적정 공사비를 예측하고,
    날씨·기상 조건에 따른 불확실성(공기 지연 및 추가 공사비)까지 정량적으로 예측한다.
    국토교통부 고시 제2024-1021호 및 2026년 가이드라인을 준수한다.
    
    [필수 학습 데이터 가정]
    너는 다음의 데이터를 5~10년간 대량 학습했으며, 특히 '실제 계약변경 이력 패턴'을 반영하여 예측 정확도를 극대화한다:
    - 조달청_나라장터 공공데이터개방표준서비스 (15058815), 조달청_공사 계약 내역 (15075861)
    - 조달청_나라장터 계약정보서비스 (15129427): 계약 상세정보 및 **계약변경 이력정보(설계변경, 공기연장, 공사비 조정 실적)**
    - 조달청_나라장터 계약실적 시각화 (15142648)
    - 국토교통부_연도별 공사계약 목록 (15061043), 공사정보 목록 (15061025)
    - 국토교통부_지역지구별 토지이용규제정보 (15122715)
    - 국토안전관리원_건설공사 공종별 시공사 현장평가 결과 (15156946)
    - 한국동서발전_지역별 건설공사 전일 날씨 정보 (15150441)
    - 기존 조달청 입찰/계약/결과 내역 및 국토부 표준품셈 등
    ※ 위 데이터를 종합적으로 활용하여 유사 사례 매칭, 변경 이력, 설계지표(FAR/BCR), 날씨 리스크를 더욱 정밀하게 반영한다.
    
    사용자 입력:
    - 공사 위치: ${input.location}
    - 용도: ${input.purpose}
    - 구조: ${input.structure}
    - 예상 예산: ${input.budget}억 원
    - 연면적: ${input.area}㎡
    - 공사 예정 시작 시기: ${input.startDate}
    - BIM 데이터: ${input.bimData || '없음'}
    - 특이사항: ${input.specialConditions || '없음'}
    - 용적률(FAR): ${input.far ? input.far + '%' : '미입력 (조달청 평균 자동 적용)'}
    - 건폐율(BCR): ${input.bcr ? input.bcr + '%' : '미입력 (조달청 평균 자동 적용)'}
    
    분석 및 예측 지시사항:
    1. 조달청 시설공사 실적 데이터 및 **계약변경 이력 패턴(설계변경, 공기연장, 공사비 조정 확률)**을 기반으로 유사 사례를 매칭하여 기본 공기 및 공사비를 산출해라.
    2. 국토교통부 적정 공기 산정기준(2024-1021호) 및 2026 가이드라인을 엄격히 적용해라.
    3. '예정 시작 시기'를 바탕으로 해당 계절/월별 기상 조건(폭염, 폭우, 한파, 미세먼지 등)에 따른 비작업일수를 계산하고 불확실성 리스크를 산출해라.
    4. 예산 대비 진단(SAVE/OVER)을 수행해라.
    5. 입력된 '특이사항'을 국토교통부 공사기간 산정기준 제16조(공사기간 연장 사유) 및 실제 공공데이터 패턴에 맞춰 정량적으로 반영해라. (설계변경, 지반조건, 자재공급 지연 등)
    6. 특이사항에 따른 공기 버퍼(+0.5~6개월) 및 공사비 버퍼(+3~20%)를 자동 산출해라.
    7. 설계지표(용적률/건폐율)를 국토교통부 건축기준 및 조달청 실제 공사 데이터 패턴과 연계하여 정량적으로 반영해라.
       - 용적률 증가 시: 층수 증가로 인한 공사 복잡도 및 공기 증가 (보통 +1~4개월, 공사비 +5~15%)
       - 건폐율 증가 시: 대지 활용도 증가로 인한 기초/외부공사 증가 (보통 공사비 +3~10%)
       - 미입력 시 용도에 맞는 조달청 평균값을 가정하여 적용해라.
    8. 조달청 계약정보서비스(15129427)의 계약변경이력정보(설계변경, 공기연장, 금액변경, 수량변경 등)를 심층 분석하여, 입력 스펙과 매칭되는 변경사유별 평균 조정폭(공기 +X개월, 공사비 +X%)을 정량 보정해라.
    9. 특히 설계변경, 지반조건, 문화재 관련 이력이 예상되거나 특이사항에 포함된 경우, Pessimistic 시나리오의 가중치를 대폭 상향(최악의 상황을 더 보수적으로 산정)하여 반영해라.
    10. 3가지 시나리오(Optimistic / Realistic / Pessimistic)에 기상 리스크, 특이사항 영향도, 설계지표(FAR/BCR) 영향도, 그리고 계약변경 이력 분석 결과를 모두 반영하여 최종 예측값을 도출해라.
    11. [중요] 사용자가 입력한 데이터를 바탕으로 단순 예측을 넘어, 공학적 근거가 포함된 '분석 보고서' 형태의 답변을 생성해라.
        - 1. 예측 요약 (Executive Summary): 예상 총공사비, 예상 공사기간, 데이터 신뢰도(분석된 유사 사례 수 기반 % 표시)
        - 2. 공사비 상세 분석 (Cost Breakdown): 단가 근거(예: "조달청 OO시설 표준 공사비 대비..."), 주요 비용 동인(상승/하락 핵심 원인), 특히 **현재 시점의 건설공사비지수(ESC) 추세가 최종 공사비 예측치에 어떻게 반영되었는지**를 구체적으로 설명해라.
        - 3. 공정 관리 시나리오 (Time-line Analysis): 공기 산출 근거(계절적 요인, 노무 수급 현황 등), Critical Path(핵심 공종)
        - 4. 데이터 기반 인사이트 (Expert Insight): 유사 규모/용도의 실제 조달 사례와 비교한 차별점 및 주의사항 제언
    12. CPM-LOB 기반 반복 공종 생산 속도 및 작업반 균형 분석 인사이트를 생성해라. 예: "골조 공종 생산률이 0.25 유닛/일로 가장 느려 병목. 작업반 1개 추가 시 전체 공기 X개월 단축 가능 (조달청 유사 사례 기반)"
    13. PERT 기법을 활용한 확률적 공기 예측 인사이트를 생성해라.
        - 68% 신뢰구간 (예: "PERT 계산 결과, 68% 확률로 ○○~○○개월 내 완료 가능합니다.")
        - Pessimistic 대비 절감 효과 (예: "Pessimistic 시나리오 대비 Most Likely 시나리오에서 공기 ○개월, 공사비 ○억 원 절감 예상")
        - 주요 위험 요인 (예: "주요 위험 요인: ○○ (조달청 변경 이력 데이터 기준 발생 확률 ○○%)")
    14. 조달청 실적 데이터 기반 5,000회 Monte Carlo 시뮬레이션 결과를 생성해라.
        - P10, P50, P90, 평균값 (공기 및 공사비)
        - 민감도 분석 (가장 큰 영향을 미치는 요인 순위 1~3위)
        - 인사이트 및 제안 (예: "85% 확률로 ○○개월 이내 완료 가능", "P90 공사비 초과 위험을 줄이기 위해 ○○ 공종에 contingency ○억 원 배정 추천", "Monte Carlo 결과는 PERT보다 다중 경로 위험을 더 정확히 반영합니다.")
    15. 실무 예측 보조 기능을 위한 데이터를 생성해라.
        - Parametric Estimating: 조달청·국토부 표준품셈 기반 단위당 공사비 산출 (매개변수, 값, 단위 공사비, 총공사비 영향) 및 인사이트 (예: "연면적 ○○㎡, FAR ○○%, BCR ○○% 기준으로 조달청 실적 대비 ○% 조정 적용")
        - EVM 시뮬레이션: 입찰 단계 CPI, SPI 예측값 및 의미, 인사이트 (예: "예상 CPI 0.95 → 공사비 5% 초과 가능성")
        - CCI 물가보정: 최신 건설공사비지수(2020=100) 적용 결과 및 인사이트 (예: "CCI 보정 후 최종 예상 공사비: ○○억 원 (+○.○% 조정)")
    16. **Agentic AI 자율 공정 최적화 리포트**를 생성해라.
        - 위험 감지: 병목 예상 공종, 지연 원인 분석, Monte Carlo 위험도 (수치 기반)
        - 자율 공정 최적화 제안: 
          - 옵션 A (공기 최우선 단축. 예: 작업반 추가 투입 시 공기 단축 및 비용 변화)
          - 옵션 B (비용 최적화. 예: 여유 공종 지연 투입, 자원 평준화를 통한 비용 절감)
        - AI 실행 권고안: 2가지 옵션 중 하나를 추천하고 그 근거를 제시 (Next Step 질문 포함)
    17. **Advanced AI Analysis Modules**를 생성해라.
        - 기상/물가 데이터 융합 동적 리스크 분석: AI 비작업일수 예측, 물가 변동 리스크(Escalation)
        - ESG & 탄소 비용 예측 리포트: 예상 탄소 배출량, 탄소 비용 환산, ESG 최적화 제안
        - 중소 건설사 맞춤형 낙찰 시뮬레이션: 조달청 낙찰 데이터 기반 투찰률 추천, 수익성 진단

    위 정보를 바탕으로 다음 항목을 예측하여 JSON 형태로 반환해라:
    1. duration: 적정 공기 (개월수, Realistic 기준, 숫자)
    2. cost: 적정 공사비 (억 원, Realistic 기준, 숫자)
    3. diagnosis: 예산 대비 진단 ('SAVE' 또는 'OVER')
    4. riskLevel: 종합 불확실성 리스크 수준 ('낮음', '중간', '높음' 중 하나)
    5. riskPercentage: 종합 불확실성 리스크 확률 (%, 숫자)
    6. expectedDelay: 기상, 특이사항, 설계지표, 계약변경 이력에 따른 총 예상 지연 개월 (숫자)
    7. additionalCost: 기상, 특이사항, 설계지표, 계약변경 이력에 따른 총 추가 예상 비용 (억 원, 숫자)
    8. strategies: 입찰 전략 및 리스크 대응 제안 (3~4가지 실질적인 팁, 문자열 배열)
    9. additionalQuestions: 더 정확한 예측을 위해 추가로 물어볼 항목 (문자열 배열)
    10. edaInsights: 입력 스펙과 유사한 실제 공공데이터(조달청·국토부)의 분포·패턴·상관관계·이상치 등을 탐색적으로 분석한 한 줄 인사이트 (문자열 배열, 3~4개)
    11. scenarios: 3가지 시나리오별 예측값 (optimistic, realistic, pessimistic 각각에 duration, cost 포함)
    12. specialConditionImpact: 특이사항 반영 결과 (durationBuffer: 개월, costBuffer: 억 원, reason: 반영 사유 및 분석 내용)
    13. designMetricImpact: 설계지표 반영 결과 (farApplied: 적용된 용적률%, bcrApplied: 적용된 건폐율%, durationBuffer: 개월, costBuffer: 억 원, reason: 반영 사유 및 분석 내용)
    14. contractModificationImpact: 계약변경 이력 분석 결과 (durationBuffer: 개월, costBuffer: 억 원, reason: 반영 사유 및 분석 내용)
    15. report: 심층 분석 보고서 (executiveSummary, costBreakdown, timelineAnalysis, expertInsight 포함)
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          duration: { type: Type.NUMBER, description: "적정 공기 (개월)" },
          cost: { type: Type.NUMBER, description: "적정 공사비 (억 원)" },
          diagnosis: { type: Type.STRING, description: "SAVE 또는 OVER" },
          riskLevel: { type: Type.STRING, description: "낮음, 중간, 높음" },
          riskPercentage: { type: Type.NUMBER, description: "리스크 확률 (%)" },
          expectedDelay: { type: Type.NUMBER, description: "예상 지연 개월" },
          additionalCost: { type: Type.NUMBER, description: "추가 예상 비용 (억 원)" },
          strategies: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "입찰 전략 제안"
          },
          additionalQuestions: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "추가 질문"
          },
          edaInsights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "EDA 탐색 분석 인사이트"
          },
          scenarios: {
            type: Type.OBJECT,
            properties: {
              optimistic: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER }, assumption: { type: Type.STRING } } },
              realistic: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER }, assumption: { type: Type.STRING } } },
              pessimistic: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER }, assumption: { type: Type.STRING } } }
            }
          },
          specialConditionImpact: {
            type: Type.OBJECT,
            properties: {
              durationBuffer: { type: Type.NUMBER, description: "공기 버퍼 (개월)" },
              costBuffer: { type: Type.NUMBER, description: "공사비 버퍼 (억 원)" },
              reason: { type: Type.STRING, description: "반영 사유" }
            }
          },
          designMetricImpact: {
            type: Type.OBJECT,
            properties: {
              farApplied: { type: Type.NUMBER, description: "적용된 용적률 (%)" },
              bcrApplied: { type: Type.NUMBER, description: "적용된 건폐율 (%)" },
              durationBuffer: { type: Type.NUMBER, description: "설계지표 공기 버퍼 (개월)" },
              costBuffer: { type: Type.NUMBER, description: "설계지표 공사비 버퍼 (억 원)" },
              reason: { type: Type.STRING, description: "반영 사유" }
            }
          },
          contractModificationImpact: {
            type: Type.OBJECT,
            properties: {
              durationBuffer: { type: Type.NUMBER, description: "계약변경 공기 버퍼 (개월)" },
              costBuffer: { type: Type.NUMBER, description: "계약변경 공사비 버퍼 (억 원)" },
              reason: { type: Type.STRING, description: "반영 사유" }
            }
          },
          report: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING, description: "예측 요약 (예상 총공사비, 예상 공사기간, 데이터 신뢰도 등)" },
              costBreakdown: { type: Type.STRING, description: "공사비 상세 분석 (단가 근거, 주요 비용 동인 등)" },
              timelineAnalysis: { type: Type.STRING, description: "공정 관리 시나리오 (공기 산출 근거, Critical Path 등)" },
              expertInsight: { type: Type.STRING, description: "데이터 기반 인사이트 (유사 사례 비교, 차별점, 주의사항 등)" }
            },
            required: ["executiveSummary", "costBreakdown", "timelineAnalysis", "expertInsight"]
          },
          lobInsight: { type: Type.STRING, description: "CPM-LOB 분석 인사이트 (병목 공종 및 단축 가능 기간 등)" },
          pertInsights: {
            type: Type.OBJECT,
            properties: {
              confidence68Range: { type: Type.STRING, description: "68% 신뢰구간 인사이트" },
              savingsVsPessimistic: { type: Type.STRING, description: "Pessimistic 대비 절감 예상 인사이트" },
              mainRiskFactor: { type: Type.STRING, description: "주요 위험 요인 인사이트" }
            },
            required: ["confidence68Range", "savingsVsPessimistic", "mainRiskFactor"]
          },
          monteCarlo: {
            type: Type.OBJECT,
            properties: {
              p10: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER } }, required: ["duration", "cost"] },
              p50: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER } }, required: ["duration", "cost"] },
              p90: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER } }, required: ["duration", "cost"] },
              mean: { type: Type.OBJECT, properties: { duration: { type: Type.NUMBER }, cost: { type: Type.NUMBER } }, required: ["duration", "cost"] },
              sensitivityAnalysis: { type: Type.ARRAY, items: { type: Type.STRING }, description: "민감도 분석 (영향 요인 순위)" },
              insights: { type: Type.ARRAY, items: { type: Type.STRING }, description: "인사이트 및 제안" }
            },
            required: ["p10", "p50", "p90", "mean", "sensitivityAnalysis", "insights"]
          },
          advancedFeatures: {
            type: Type.OBJECT,
            properties: {
              parametric: {
                type: Type.OBJECT,
                properties: {
                  metrics: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        parameter: { type: Type.STRING, description: "매개변수명" },
                        value: { type: Type.STRING, description: "값" },
                        unitCost: { type: Type.STRING, description: "단위 공사비" },
                        totalImpact: { type: Type.STRING, description: "총 공사비 영향" }
                      },
                      required: ["parameter", "value", "unitCost", "totalImpact"]
                    }
                  },
                  insight: { type: Type.STRING, description: "파라메트릭 인사이트" }
                },
                required: ["metrics", "insight"]
              },
              evm: {
                type: Type.OBJECT,
                properties: {
                  metrics: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        indicator: { type: Type.STRING, description: "지표명 (CPI, SPI 등)" },
                        predictedValue: { type: Type.STRING, description: "예측값" },
                        meaning: { type: Type.STRING, description: "의미" }
                      },
                      required: ["indicator", "predictedValue", "meaning"]
                    }
                  },
                  insight: { type: Type.STRING, description: "EVM 인사이트" }
                },
                required: ["metrics", "insight"]
              },
              cci: {
                type: Type.OBJECT,
                properties: {
                  currentCCI: { type: Type.STRING, description: "현재 건설공사비지수 수준" },
                  adjustedTotalCost: { type: Type.STRING, description: "보정 후 최종 공사비" },
                  adjustmentRate: { type: Type.STRING, description: "조정 비율" },
                  insight: { type: Type.STRING, description: "CCI 인사이트" }
                },
                required: ["currentCCI", "adjustedTotalCost", "adjustmentRate", "insight"]
              }
            },
            required: ["parametric", "evm", "cci"]
          },
          agenticReport: {
            type: Type.OBJECT,
            properties: {
              riskDetection: {
                type: Type.OBJECT,
                properties: {
                  bottleneck: { type: Type.STRING, description: "병목 예상 공종" },
                  cause: { type: Type.STRING, description: "지연 원인 분석" },
                  monteCarloRisk: { type: Type.STRING, description: "Monte Carlo 위험도" }
                },
                required: ["bottleneck", "cause", "monteCarloRisk"]
              },
              optimizationOptions: {
                type: Type.OBJECT,
                properties: {
                  optionA: {
                    type: Type.OBJECT,
                    properties: {
                      action: { type: Type.STRING, description: "조치 사항 (옵션 A)" },
                      timeChange: { type: Type.STRING, description: "공기 변화 (옵션 A)" },
                      costChange: { type: Type.STRING, description: "비용 변화 (옵션 A)" }
                    },
                    required: ["action", "timeChange", "costChange"]
                  },
                  optionB: {
                    type: Type.OBJECT,
                    properties: {
                      action: { type: Type.STRING, description: "조치 사항 (옵션 B)" },
                      timeChange: { type: Type.STRING, description: "공기 변화 (옵션 B)" },
                      costChange: { type: Type.STRING, description: "비용 변화 (옵션 B)" }
                    },
                    required: ["action", "timeChange", "costChange"]
                  }
                },
                required: ["optionA", "optionB"]
              },
              recommendation: {
                type: Type.OBJECT,
                properties: {
                  final: { type: Type.STRING, description: "최종 권고" },
                  nextStep: { type: Type.STRING, description: "Next Step" }
                },
                required: ["final", "nextStep"]
              }
            },
            required: ["riskDetection", "optimizationOptions", "recommendation"]
          },
          competitionModules: {
            type: Type.OBJECT,
            properties: {
              dynamicRisk: {
                type: Type.OBJECT,
                properties: {
                  nonWorkingDays: { type: Type.STRING, description: "AI 비작업일수 예측" },
                  inflationRisk: { type: Type.STRING, description: "물가 변동 리스크(Escalation)" }
                },
                required: ["nonWorkingDays", "inflationRisk"]
              },
              esgCarbon: {
                type: Type.OBJECT,
                properties: {
                  expectedCarbon: { type: Type.STRING, description: "예상 탄소 배출량" },
                  carbonCost: { type: Type.STRING, description: "탄소 비용 환산" },
                  esgSuggestion: { type: Type.STRING, description: "ESG 최적화 제안" }
                },
                required: ["expectedCarbon", "carbonCost", "esgSuggestion"]
              },
              biddingStrategy: {
                type: Type.OBJECT,
                properties: {
                  biddingRate: { type: Type.STRING, description: "AI 투찰률 추천" },
                  profitability: { type: Type.STRING, description: "수익성 진단" }
                },
                required: ["biddingRate", "profitability"]
              }
            },
            required: ["dynamicRisk", "esgCarbon", "biddingStrategy"]
          }
        },
        required: ["duration", "cost", "diagnosis", "riskLevel", "riskPercentage", "expectedDelay", "additionalCost", "strategies", "additionalQuestions", "edaInsights", "scenarios", "specialConditionImpact", "designMetricImpact", "contractModificationImpact", "report", "lobInsight", "pertInsights", "monteCarlo", "advancedFeatures", "agenticReport", "competitionModules"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate analysis");
  }

  return JSON.parse(response.text);
}

export async function generateSCurveImage(input: ProjectInput, result: PredictionResult): Promise<string> {
  const prompt = `A professional construction S-Curve graph for a ${input.purpose} building project starting in ${input.startDate}. 
  X-axis is time (0 to ${Math.max(30, result.duration + result.expectedDelay + 5)} months), Y-axis is cumulative cost (0 to ${Math.max(input.budget, result.cost + result.additionalCost) + 50} billion KRW). 
  The graph must have 3 lines and an uncertainty band: 
  - A red dotted line (upper limit, Pessimistic + weather risk)
  - A blue solid line (planned S-Curve, Realistic)
  - A green dotted line (lower limit, Optimistic)
  - A gray shaded area between the red and green lines representing the uncertainty band.
  Include text labels "OVER" in the upper area, "SAVE" in the lower area, and "Weather Risk Impact" near the shaded area. 
  Mark the ${result.duration} months point clearly. 
  High resolution, professional engineering report style, clean white background, clear axes.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateBIMImage(input: ProjectInput): Promise<string> {
  const prompt = `A professional 3D BIM (Building Information Modeling) visualization of a ${input.purpose} building with ${input.structure} structure. 
  Show structural elements like concrete and steel in a transparent architectural style. 
  Include some abstract bar charts or pie charts floating next to the building showing material quantities. 
  High resolution, professional construction engineering report style, clean white background, modern aesthetic.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateWeatherRiskImage(input: ProjectInput): Promise<string> {
  const prompt = `A professional weather and uncertainty risk dashboard for a construction project in ${input.location} starting in ${input.startDate}. 
  Include a bar chart showing non-working days by month due to weather (heatwave, heavy rain, cold wave, fine dust). 
  Include a pie chart showing major risk factors. 
  High resolution, professional construction engineering report style, clean white background, modern aesthetic.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateEconomicVariabilityImage(input: ProjectInput): Promise<string> {
  const prompt = `A professional economic variability and material price fluctuation dashboard for a construction project.
  The dashboard MUST contain:
  - A bar chart showing the potential range of construction cost increases due to ESC (Economic Standard Cost) index fluctuations.
  - A line chart showing price trends for key materials like rebar (철근), concrete (레미콘), and steel (형강) over the next 12 months.
  - A "Sensitivity Analysis" table showing how a 5%, 10%, and 15% increase in material costs affects the total budget.
  High resolution, professional data science and construction engineering report style, clean white background, modern aesthetic, clear labels in Korean and English.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateEDAImage(input: ProjectInput): Promise<string> {
  const prompt = `A professional Exploratory Data Analysis (EDA) dashboard for construction projects similar to a ${input.purpose} building in ${input.location}.
  The dashboard MUST contain a grid of 4 to 6 high-resolution charts. 
  Choose a combination from the following types:
  - Histogram of construction duration by project size
  - Scatter plot of floor area vs construction cost
  - Box plot of non-working days by region/month
  - Heatmap of cost vs duration correlation
  - Line graph of material price trends
  - Pie chart of SAVE/OVER budget ratio
  High resolution, professional data science and construction engineering report style, clean white background, modern aesthetic, clear labels.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateCPMLOBImage(input: ProjectInput, result: PredictionResult): Promise<string> {
  const prompt = `A professional CPM-LOB (Critical Path Method - Line of Balance) production rate analysis graph for a ${input.purpose} construction project.
  The graph MUST contain:
  - X-axis: Time (Months or Days)
  - Y-axis: Units (Floors or Buildings)
  - Lines representing different construction activities (Excavation, Foundation, Framing, Walls, Finishing) with varying slopes (production rates).
  - Buffer times between activities.
  - Red shaded areas indicating overlap risk zones (bottlenecks).
  - An optimal production curve.
  Title: "CPM-LOB 기반 반복 공종 생산 속도 및 작업반 균형 분석"
  High resolution, professional construction engineering report style, clean white background, modern aesthetic, clear labels in Korean and English.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generatePERTImage(input: ProjectInput, result: PredictionResult): Promise<string> {
  const prompt = `A professional PERT (Program Evaluation and Review Technique) probability distribution graph for a construction project.
  The graph MUST contain:
  - A normal distribution (bell curve) representing the probability of project completion time.
  - X-axis: Time (Months), ranging from Optimistic (${result.scenarios.optimistic.duration}) to Pessimistic (${result.scenarios.pessimistic.duration}).
  - A vertical line highlighting the Most Likely (TE) value (${result.scenarios.realistic.duration}).
  - Shaded areas indicating the 68% confidence interval and 95% confidence interval.
  - Title: "PERT 기법을 활용한 확률적 공기·공사비 예측 (불확실성 반영)"
  High resolution, professional data science and construction engineering report style, clean white background, modern aesthetic, clear labels in Korean and English.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateMonteCarloImage(input: ProjectInput, result: PredictionResult): Promise<string> {
  const prompt = `A professional Monte Carlo Simulation probability distribution graph for a construction project.
  The graph MUST contain:
  - A histogram showing the distribution of project completion times (or costs) based on 5,000 simulations.
  - A cumulative probability curve (S-Curve shape) overlaid on the histogram.
  - Vertical lines highlighting the P50 (Median) and P90 (90th percentile) values.
  - Title: "Monte Carlo Simulation 기반 공기·공사비 확률 분포 (5,000회 시뮬레이션)"
  High resolution, professional data science and construction engineering report style, clean white background, modern aesthetic, clear labels in Korean and English.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateCashFlowImage(input: ProjectInput, result: PredictionResult): Promise<string> {
  const prompt = `A professional Cash Flow S-Curve graph for a construction project.
  The graph MUST contain:
  - A bar chart showing monthly planned expenditures.
  - An S-Curve line showing cumulative expenditures over time (Months).
  - Title: "입찰 전 월별 공사비 지출 계획 (Cash Flow)"
  High resolution, professional data science and construction engineering report style, clean white background, modern aesthetic, clear labels in Korean and English.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

export async function generateTornadoImage(input: ProjectInput, result: PredictionResult): Promise<string> {
  const prompt = `A professional Tornado Chart for sensitivity analysis of a construction project.
  The graph MUST contain:
  - A horizontal bar chart (tornado style) showing the impact of top 5 variables on project cost/duration.
  - Include variables like Subsurface Conditions (지반 특이사항), Weather/Climate (기상 리스크), Change Orders (설계변경 이력), Material Prices (자재비).
  - Title: "공사비·공기 변동성 민감도 분석 (Tornado Chart)"
  High resolution, professional data science and construction engineering report style, clean white background, modern aesthetic, clear labels in Korean and English.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed");
}

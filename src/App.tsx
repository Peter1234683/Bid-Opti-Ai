/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Building2, Calculator, Calendar, MapPin, HardHat, FileSpreadsheet, ArrowRight, Loader2, TrendingUp, TrendingDown, CheckCircle2, AlertCircle, CloudLightning, ShieldAlert, BarChart3, FileText, CloudRain, Leaf, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeProject, generateSCurveImage, generateBIMImage, generateWeatherRiskImage, generateEDAImage, generateEconomicVariabilityImage, generateCPMLOBImage, generatePERTImage, generateMonteCarloImage, generateCashFlowImage, generateTornadoImage, ProjectInput, PredictionResult } from './services/geminiService';

export default function App() {
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [loadingText, setLoadingText] = useState('');
  
  const [formData, setFormData] = useState<ProjectInput>({
    location: '',
    purpose: '학교',
    structure: '철근콘크리트(RC)',
    budget: 0,
    area: 0,
    startDate: '',
    bimData: '',
    specialConditions: '',
    far: undefined,
    bcr: undefined
  });

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [sCurveImg, setSCurveImg] = useState<string>('');
  const [bimImg, setBimImg] = useState<string>('');
  const [weatherImg, setWeatherImg] = useState<string>('');
  const [edaImg, setEdaImg] = useState<string>('');
  const [economicImg, setEconomicImg] = useState<string>('');
  const [lobImg, setLobImg] = useState<string>('');
  const [pertImg, setPertImg] = useState<string>('');
  const [monteCarloImg, setMonteCarloImg] = useState<string>('');
  const [cashFlowImg, setCashFlowImg] = useState<string>('');
  const [tornadoImg, setTornadoImg] = useState<string>('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'budget' || name === 'area' || name === 'far' || name === 'bcr' ? (value === '' ? undefined : Number(value)) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('loading');
    
    try {
      setLoadingText('조달청·국토부 및 유관기관 빅데이터 심층 분석 중...');
      const prediction = await analyzeProject(formData);
      setResult(prediction);

      setLoadingText('S-Curve, BIM, 리스크, 경제적 변동성, CPM-LOB, PERT, Monte Carlo 및 실무 보조 시각화 생성 중...');
      const [sCurve, bim, weather, eda, economic, lob, pert, monteCarlo, cashFlow, tornado] = await Promise.all([
        generateSCurveImage(formData, prediction),
        generateBIMImage(formData),
        generateWeatherRiskImage(formData),
        generateEDAImage(formData),
        generateEconomicVariabilityImage(formData),
        generateCPMLOBImage(formData, prediction),
        generatePERTImage(formData, prediction),
        generateMonteCarloImage(formData, prediction),
        generateCashFlowImage(formData, prediction),
        generateTornadoImage(formData, prediction)
      ]);
      
      setSCurveImg(sCurve);
      setBimImg(bim);
      setWeatherImg(weather);
      setEdaImg(eda);
      setEconomicImg(economic);
      setLobImg(lob);
      setPertImg(pert);
      setMonteCarloImg(monteCarlo);
      setCashFlowImg(cashFlow);
      setTornadoImg(tornado);
      
      setStep('result');
    } catch (error) {
      console.error("Prediction failed:", error);
      alert("예측 중 오류가 발생했습니다. 다시 시도해주세요.");
      setStep('input');
    }
  };

  const resetForm = () => {
    setStep('input');
    setResult(null);
    setSCurveImg('');
    setBimImg('');
    setWeatherImg('');
    setEdaImg('');
    setEconomicImg('');
    setLobImg('');
    setPertImg('');
    setMonteCarloImg('');
    setCashFlowImg('');
    setTornadoImg('');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-700">
            <HardHat className="w-6 h-6" />
            <span className="text-xl font-bold tracking-tight">Bid Opti AI</span>
            <span className="text-sm font-medium text-slate-500 ml-2 hidden sm:inline-block">조달AI 예측기</span>
          </div>
          <div className="text-sm text-slate-500 font-medium hidden md:block">
            국토교통부 적정 공기 산정기준(2024-1021호) 및 2026 가이드라인 준수
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {step === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 bg-blue-50 border-b border-blue-100">
                  <h2 className="text-2xl font-bold text-blue-900 mb-2">안녕하세요! 조달AI 예측기 Bid Opti입니다.</h2>
                  <p className="text-blue-700">조달청 + 국토부 기준을 모두 반영해 적정 공기·공사비와 날씨 리스크까지 예측해드릴게요. 공사 스펙과 예정 시작 시기를 알려주세요~</p>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        공사 위치
                      </label>
                      <input
                        required
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="예: 서울특별시 강남구"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        공사 예정 시작 시기
                      </label>
                      <input
                        required
                        type="text"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        placeholder="예: 2026년 7월"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        용도
                      </label>
                      <select
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                      >
                        <option value="학교">학교</option>
                        <option value="청사">청사</option>
                        <option value="복지관">복지관</option>
                        <option value="문화시설">문화시설</option>
                        <option value="병원">병원</option>
                        <option value="주거">주거</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <HardHat className="w-4 h-4 text-slate-400" />
                        구조
                      </label>
                      <select
                        name="structure"
                        value={formData.structure}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                      >
                        <option value="철근콘크리트(RC)">철근콘크리트(RC)</option>
                        <option value="철골(S)">철골(S)</option>
                        <option value="철골철근콘크리트(SRC)">철골철근콘크리트(SRC)</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Calculator className="w-4 h-4 text-slate-400" />
                        연면적 (㎡)
                      </label>
                      <input
                        required
                        type="number"
                        name="area"
                        min="0"
                        value={formData.area || ''}
                        onChange={handleInputChange}
                        placeholder="예: 5000"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        용적률 (FAR) % <span className="text-slate-400 font-normal">(선택)</span>
                      </label>
                      <input
                        type="number"
                        name="far"
                        min="0"
                        value={formData.far || ''}
                        onChange={handleInputChange}
                        placeholder="예: 250 (미입력시 평균 적용)"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        건폐율 (BCR) % <span className="text-slate-400 font-normal">(선택)</span>
                      </label>
                      <input
                        type="number"
                        name="bcr"
                        min="0"
                        value={formData.bcr || ''}
                        onChange={handleInputChange}
                        placeholder="예: 60 (미입력시 평균 적용)"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <TrendingUp className="w-4 h-4 text-slate-400" />
                      기초금액 / 예상 예산 (억 원)
                    </label>
                    <input
                      required
                      type="number"
                      name="budget"
                      min="0"
                      value={formData.budget || ''}
                      onChange={handleInputChange}
                      placeholder="예: 150"
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-lg font-medium text-blue-700"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <FileSpreadsheet className="w-4 h-4 text-slate-400" />
                      BIM 물량 데이터 요약 <span className="text-slate-400 font-normal">(선택)</span>
                    </label>
                    <textarea
                      name="bimData"
                      value={formData.bimData}
                      onChange={handleInputChange}
                      placeholder="예: 콘크리트 1500m³, 철근 300ton, 주요 마감재 등 (입력 시 더 정확한 예측이 가능합니다)"
                      rows={3}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <AlertCircle className="w-4 h-4 text-slate-400" />
                      특이사항 <span className="text-slate-400 font-normal">(선택)</span>
                    </label>
                    <textarea
                      name="specialConditions"
                      value={formData.specialConditions}
                      onChange={handleInputChange}
                      placeholder="예: 연약지반, 문화재 발굴 가능성, 관급자재 공급 지연 우려, 도심지 협소한 작업공간 등 (국토부 기준 제16조 연장 사유 자동 반영)"
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-lg"
                  >
                    AI 예측 시작하기
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl animate-pulse"></div>
                <Loader2 className="w-16 h-16 text-blue-600 animate-spin relative z-10" />
              </div>
              <h3 className="mt-8 text-2xl font-bold text-slate-800">AI가 데이터를 분석하고 있습니다</h3>
              <p className="mt-2 text-slate-500 font-medium">{loadingText}</p>
              <div className="mt-8 flex gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </motion.div>
          )}

          {step === 'result' && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* 1. 예측 결과 한눈에 보기 */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="text-xl">📊</span> 예측 결과 한눈에 보기
                  </h3>
                </div>
                <div className="p-6">
                  {/* 특이사항, 설계지표, 계약변경 이력 영향도 알림 패널 */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                    {result.specialConditionImpact && (result.specialConditionImpact.durationBuffer > 0 || result.specialConditionImpact.costBuffer > 0) && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-bold text-amber-900">특이사항 반영 결과</h4>
                          <p className="text-xs text-amber-800 mt-1">{result.specialConditionImpact.reason}</p>
                          <div className="flex flex-wrap gap-2 mt-2 text-xs font-semibold text-amber-700 bg-amber-100/50 inline-flex px-2 py-1 rounded-lg">
                            <span>공기: +{result.specialConditionImpact.durationBuffer}개월</span>
                            <span>공사비: +{result.specialConditionImpact.costBuffer}억 원</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {result.designMetricImpact && (
                      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3">
                        <Building2 className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-bold text-indigo-900">설계지표(FAR/BCR) 반영</h4>
                          <p className="text-xs text-indigo-800 mt-1">{result.designMetricImpact.reason}</p>
                          <div className="flex flex-wrap gap-2 mt-2 text-xs font-semibold text-indigo-700 bg-indigo-100/50 inline-flex px-2 py-1 rounded-lg">
                            <span>용적률: {result.designMetricImpact.farApplied}%</span>
                            <span>건폐율: {result.designMetricImpact.bcrApplied}%</span>
                            <span className="ml-1 border-l border-indigo-300 pl-1">공기: +{result.designMetricImpact.durationBuffer}개월</span>
                            <span>공사비: +{result.designMetricImpact.costBuffer}억 원</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {result.contractModificationImpact && (
                      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-start gap-3">
                        <FileSpreadsheet className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-bold text-purple-900">계약변경 이력(15129427) 분석</h4>
                          <p className="text-xs text-purple-800 mt-1">{result.contractModificationImpact.reason}</p>
                          <div className="flex flex-wrap gap-2 mt-2 text-xs font-semibold text-purple-700 bg-purple-100/50 inline-flex px-2 py-1 rounded-lg">
                            <span>공기: +{result.contractModificationImpact.durationBuffer}개월</span>
                            <span>공사비: +{result.contractModificationImpact.costBuffer}억 원</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3가지 시나리오 카드 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex flex-col justify-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100 rounded-bl-full -mr-8 -mt-8 opacity-50"></div>
                      <h4 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Optimistic (최상)
                      </h4>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-xs text-emerald-600 mb-0.5">예상 공기</p>
                          <p className="text-xl font-bold text-emerald-900">{result.scenarios.optimistic.duration}<span className="text-sm font-medium ml-0.5">개월</span></p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-emerald-600 mb-0.5">예상 공사비</p>
                          <p className="text-xl font-bold text-emerald-900">{result.scenarios.optimistic.cost}<span className="text-sm font-medium ml-0.5">억</span></p>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-xl bg-blue-50 border-2 border-blue-200 flex flex-col justify-center relative shadow-sm transform md:-translate-y-2">
                      <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">추천 (Realistic)</div>
                      <h4 className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" /> Realistic (현실적)
                      </h4>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-xs text-blue-600 mb-0.5">적정 공기</p>
                          <p className="text-2xl font-bold text-blue-900">{result.scenarios.realistic.duration}<span className="text-sm font-medium ml-0.5">개월</span></p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-blue-600 mb-0.5">적정 공사비</p>
                          <p className="text-2xl font-bold text-blue-900">{result.scenarios.realistic.cost}<span className="text-sm font-medium ml-0.5">억</span></p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 flex flex-col justify-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-rose-100 rounded-bl-full -mr-8 -mt-8 opacity-50"></div>
                      <h4 className="text-sm font-bold text-rose-700 mb-2 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4" /> Pessimistic (최악)
                      </h4>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-xs text-rose-600 mb-0.5">최대 공기</p>
                          <p className="text-xl font-bold text-rose-900">{result.scenarios.pessimistic.duration}<span className="text-sm font-medium ml-0.5">개월</span></p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-rose-600 mb-0.5">최대 공사비</p>
                          <p className="text-xl font-bold text-rose-900">{result.scenarios.pessimistic.cost}<span className="text-sm font-medium ml-0.5">억</span></p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`p-4 rounded-xl border flex flex-col justify-center ${
                      result.diagnosis === 'SAVE' 
                        ? 'bg-emerald-50 border-emerald-200' 
                        : 'bg-rose-50 border-rose-200'
                    }`}>
                      <h4 className="text-sm font-semibold text-slate-500 mb-1">기준 예산 대비 진단</h4>
                      <p className={`text-xl font-bold flex items-center gap-1 ${
                        result.diagnosis === 'SAVE' ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {result.diagnosis === 'SAVE' ? <TrendingDown className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
                        예산 {result.diagnosis} 예상
                      </p>
                    </div>

                    <div className={`p-4 rounded-xl border flex flex-col justify-center ${
                      result.riskLevel === '높음' ? 'bg-orange-50 border-orange-200' : 
                      result.riskLevel === '중간' ? 'bg-amber-50 border-amber-200' : 
                      'bg-blue-50 border-blue-200'
                    }`}>
                      <h4 className="text-sm font-semibold text-slate-500 mb-1 flex items-center gap-1">
                        <ShieldAlert className="w-4 h-4" /> 종합 불확실성 리스크 (기상+특이사항)
                      </h4>
                      <p className={`text-lg font-bold ${
                        result.riskLevel === '높음' ? 'text-orange-700' : 
                        result.riskLevel === '중간' ? 'text-amber-700' : 
                        'text-blue-700'
                      }`}>
                        {result.riskPercentage}% ({result.riskLevel})
                      </p>
                      <p className="text-xs font-medium mt-1 text-slate-600">
                        총 예상 지연: +{result.expectedDelay}개월 / 총 추가 비용: +{result.additionalCost}억
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 1.5. Agentic AI 위험 감지 및 자원 최적화 제안 */}
              <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-2xl shadow-sm mb-8">
                <h3 className="text-xl font-bold text-indigo-900 mb-6 flex items-center gap-2">
                  <span className="text-2xl">🤖</span> Agentic AI 최적화 리포트
                </h3>
                
                <div className="space-y-6">
                  {/* 위험 감지 리포트 */}
                  <div className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm">
                    <h4 className="text-md font-bold text-slate-800 mb-3 flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-red-500" /> 1. Agentic AI 위험 감지 리포트
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                        <p className="text-xs font-bold text-red-600 mb-1">병목 예상 공종</p>
                        <p className="text-sm text-slate-800 font-medium">{result.agenticReport.riskDetection.bottleneck}</p>
                      </div>
                      <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 md:col-span-2">
                        <p className="text-xs font-bold text-orange-600 mb-1">지연 원인 분석</p>
                        <p className="text-sm text-slate-800">{result.agenticReport.riskDetection.cause}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 md:col-span-3">
                        <p className="text-xs font-bold text-slate-600 mb-1">Monte Carlo 위험도</p>
                        <p className="text-sm text-slate-800">{result.agenticReport.riskDetection.monteCarloRisk}</p>
                      </div>
                    </div>
                  </div>

                  {/* 자율 공정 최적화 제안 (시나리오) */}
                  <div className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm">
                    <h4 className="text-md font-bold text-slate-800 mb-3 flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-blue-500" /> 2. 자율 공정 최적화 제안 (시나리오)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* 옵션 A */}
                      <div className="border border-blue-200 rounded-xl p-4 bg-gradient-to-br from-blue-50 to-white">
                        <div className="inline-flex px-2 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-md mb-3">
                          옵션 A : 공기 최우선 단축 (Fast-Track)
                        </div>
                        <div className="space-y-3 mt-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-500">조치 사항</p>
                            <p className="text-sm font-medium text-slate-900">{result.agenticReport.optimizationOptions.optionA.action}</p>
                          </div>
                          <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-blue-100">
                            <div>
                              <p className="text-xs font-semibold text-slate-500">공기 변화</p>
                              <p className="text-sm font-bold text-blue-700">{result.agenticReport.optimizationOptions.optionA.timeChange}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-semibold text-slate-500">비용 변화</p>
                              <p className="text-sm font-bold text-emerald-600">{result.agenticReport.optimizationOptions.optionA.costChange}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* 옵션 B */}
                      <div className="border border-emerald-200 rounded-xl p-4 bg-gradient-to-br from-emerald-50 to-white">
                        <div className="inline-flex px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-md mb-3">
                          옵션 B : 비용 최적화 (Cost-Saving)
                        </div>
                        <div className="space-y-3 mt-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-500">조치 사항</p>
                            <p className="text-sm font-medium text-slate-900">{result.agenticReport.optimizationOptions.optionB.action}</p>
                          </div>
                          <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-emerald-100">
                            <div>
                              <p className="text-xs font-semibold text-slate-500">공기 변화</p>
                              <p className="text-sm font-bold text-slate-700">{result.agenticReport.optimizationOptions.optionB.timeChange}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-semibold text-slate-500">비용 변화</p>
                              <p className="text-sm font-bold text-emerald-600">{result.agenticReport.optimizationOptions.optionB.costChange}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI 실행 권고안 및 다음 단계 */}
                  <div className="bg-indigo-900 text-white p-5 rounded-xl shadow-sm">
                    <h4 className="text-md font-bold mb-3 flex items-center gap-2 text-indigo-100">
                      <CheckCircle2 className="w-5 h-5 text-indigo-300" /> 3. AI 실행 권고안 및 다음 단계
                    </h4>
                    <div className="bg-indigo-800/50 p-4 rounded-lg mb-3">
                      <p className="text-xs font-semibold text-indigo-200 mb-1">최종 권고</p>
                      <p className="text-sm leading-relaxed">{result.agenticReport.recommendation.final}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-indigo-50 text-indigo-900 p-3 rounded-lg">
                      <ArrowRight className="w-5 h-5 text-indigo-600" />
                      <p className="text-sm font-bold">Next Step: {result.agenticReport.recommendation.nextStep}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 🌟 Advanced AI Analysis Modules */}
              <div className="bg-gradient-to-br from-indigo-50 via-white to-indigo-50 p-6 rounded-2xl shadow-md border border-indigo-200 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Target className="w-32 h-32 text-indigo-500" />
                </div>
                
                <h3 className="text-xl font-extrabold text-indigo-900 mb-2 flex items-center gap-2 relative z-10">
                  <span className="text-2xl">🌟</span> Advanced AI Analysis Modules
                </h3>
                <p className="text-sm font-medium text-indigo-700 mb-6 relative z-10">
                  조달청·기상청·한국은행·국토부 공공데이터 융합 분석 리포트
                </p>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
                  {/* 1. 기상/물가 데이터 융합 동적 리스크 분석 */}
                  <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm flex flex-col h-full transform hover:-translate-y-1 transition duration-300">
                    <h4 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                      <CloudRain className="w-5 h-5 text-blue-500" /> 1. 동적 리스크 분석
                    </h4>
                    <div className="space-y-4 flex-1">
                      <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                         <p className="text-xs font-bold text-blue-600 mb-1">AI 비작업일수 예측</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.dynamicRisk.nonWorkingDays}
                         </p>
                      </div>
                      <div className="bg-red-50/50 p-3 rounded-xl border border-red-100">
                         <p className="text-xs font-bold text-red-600 mb-1">물가 변동 리스크(Escalation)</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.dynamicRisk.inflationRisk}
                         </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. ESG & 탄소 비용 예측 리포트 */}
                  <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm flex flex-col h-full transform hover:-translate-y-1 transition duration-300">
                    <h4 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                      <Leaf className="w-5 h-5 text-emerald-500" /> 2. ESG & 탄소 비용 예측
                    </h4>
                    <div className="space-y-4 flex-1">
                      <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                         <p className="text-xs font-bold text-emerald-700 mb-1">예상 탄소 배출량</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.esgCarbon.expectedCarbon}
                         </p>
                      </div>
                      <div className="bg-orange-50/50 p-3 rounded-xl border border-orange-100">
                         <p className="text-xs font-bold text-orange-700 mb-1">탄소 비용 환산</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.esgCarbon.carbonCost}
                         </p>
                      </div>
                      <div className="bg-teal-50/50 p-3 rounded-xl border border-teal-100">
                         <p className="text-xs font-bold text-teal-700 mb-1">ESG 최적화 제안</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.esgCarbon.esgSuggestion}
                         </p>
                      </div>
                    </div>
                  </div>

                  {/* 3. 중소 건설사 맞춤형 낙찰 시뮬레이션 */}
                  <div className="bg-white p-5 rounded-2xl border border-purple-200 shadow-sm flex flex-col h-full transform hover:-translate-y-1 transition duration-300">
                    <h4 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                      <Target className="w-5 h-5 text-purple-500" /> 3. 낙찰 시뮬레이션
                    </h4>
                    <div className="space-y-4 flex-1">
                      <div className="bg-purple-50/50 p-3 rounded-xl border border-purple-100">
                         <p className="text-xs font-bold text-purple-700 mb-1">AI 투찰률 추천</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.biddingStrategy.biddingRate}
                         </p>
                      </div>
                      <div className="bg-pink-50/50 p-3 rounded-xl border border-pink-100">
                         <p className="text-xs font-bold text-pink-700 mb-1">수익성 진단</p>
                         <p className="text-sm text-slate-700 leading-relaxed font-medium">
                           {result.competitionModules.biddingStrategy.profitability}
                         </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 1.8. 심층 분석 보고서 */}
              {result.report && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    AI 심층 분석 보고서
                  </h3>
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                      <h4 className="text-md font-bold text-slate-800 mb-2 border-b border-slate-200 pb-2">1. 예측 요약 (Executive Summary)</h4>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed">{result.report.executiveSummary}</p>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                      <h4 className="text-md font-bold text-slate-800 mb-2 border-b border-slate-200 pb-2">2. 공사비 상세 분석 (Cost Breakdown)</h4>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed">{result.report.costBreakdown}</p>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                      <h4 className="text-md font-bold text-slate-800 mb-2 border-b border-slate-200 pb-2">3. 공정 관리 시나리오 (Time-line Analysis)</h4>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed">{result.report.timelineAnalysis}</p>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                      <h4 className="text-md font-bold text-slate-800 mb-2 border-b border-slate-200 pb-2">4. 데이터 기반 인사이트 (Expert Insight)</h4>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed">{result.report.expertInsight}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. EDA 탐색 분석 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  조달청·국토부 실제 공공데이터 EDA 탐색 분석
                </h3>
                <div className="aspect-[16/9] md:aspect-[21/9] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative mb-6">
                  {edaImg ? (
                    <img src={edaImg} alt="EDA Dashboard" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400">이미지 로드 실패</span>
                  )}
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-700 mb-3">주요 데이터 인사이트</h4>
                  <ul className="space-y-2">
                    {result.edaInsights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span className="text-slate-600">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 3. S-Curve 그래프 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  S-Curve 그래프
                </h3>
                <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative">
                  {sCurveImg ? (
                    <img src={sCurveImg} alt="S-Curve Graph" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400">이미지 로드 실패</span>
                  )}
                </div>
                <p className="text-center text-sm text-slate-500 mt-4 font-medium">
                  국토부 가이드라인 + 날씨 불확실성 반영 S-Curve
                </p>
              </div>

              {/* 3.5. 경제적 변동성 및 자재비 예측 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-blue-600" />
                  경제적 변동성 및 자재비 변동성 시각화
                </h3>
                <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative">
                  {economicImg ? (
                    <img src={economicImg} alt="Economic Variability" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400">이미지 로드 실패</span>
                  )}
                </div>
                <p className="text-center text-sm text-slate-500 mt-4 font-medium">
                  건설공사비지수(ESC) 및 주요 자재(철근, 콘크리트 등) 가격 변동 시나리오
                </p>
              </div>

              {/* 3.7. CPM-LOB 생산 속도 분석 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  CPM-LOB 기반 반복 공종 생산 속도 및 작업반 균형 분석
                </h3>
                <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative">
                  {lobImg ? (
                    <img src={lobImg} alt="CPM-LOB Graph" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400">이미지 로드 실패</span>
                  )}
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-4">
                  <h4 className="text-sm font-bold text-slate-700 mb-2">분석 인사이트</h4>
                  <p className="text-sm text-slate-600">{result.lobInsight}</p>
                </div>
              </div>

              {/* 3.8. PERT 확률적 공기 예측 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  PERT 기법을 활용한 확률적 공기·공사비 예측 (불확실성 반영)
                </h3>
                
                {/* 3가지 시나리오 비교 테이블 */}
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-sm text-left text-slate-600">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th scope="col" className="px-4 py-3">시나리오</th>
                        <th scope="col" className="px-4 py-3">예상 공기</th>
                        <th scope="col" className="px-4 py-3">예상 공사비</th>
                        <th scope="col" className="px-4 py-3">주요 가정 및 근거 (조달청 데이터 기반)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white border-b border-slate-100">
                        <td className="px-4 py-3 font-medium text-slate-900">Optimistic</td>
                        <td className="px-4 py-3 text-green-600 font-semibold">{result.scenarios.optimistic.duration}개월</td>
                        <td className="px-4 py-3">{result.scenarios.optimistic.cost}억 원</td>
                        <td className="px-4 py-3">{result.scenarios.optimistic.assumption}</td>
                      </tr>
                      <tr className="bg-blue-50 border-b border-slate-100">
                        <td className="px-4 py-3 font-medium text-blue-900">Most Likely (TE)</td>
                        <td className="px-4 py-3 text-blue-600 font-bold">{result.scenarios.realistic.duration}개월</td>
                        <td className="px-4 py-3 font-bold">{result.scenarios.realistic.cost}억 원</td>
                        <td className="px-4 py-3">{result.scenarios.realistic.assumption}</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-4 py-3 font-medium text-slate-900">Pessimistic</td>
                        <td className="px-4 py-3 text-red-600 font-semibold">{result.scenarios.pessimistic.duration}개월</td>
                        <td className="px-4 py-3">{result.scenarios.pessimistic.cost}억 원</td>
                        <td className="px-4 py-3">{result.scenarios.pessimistic.assumption}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative mb-6">
                  {pertImg ? (
                    <img src={pertImg} alt="PERT Probability Distribution" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400">이미지 로드 실패</span>
                  )}
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-700 mb-3">분석 인사이트</h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span>{result.pertInsights.confidence68Range}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      <span>{result.pertInsights.savingsVsPessimistic}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-0.5">•</span>
                      <span>{result.pertInsights.mainRiskFactor}</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* 3.9. Monte Carlo 위험 시뮬레이션 분석 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-blue-600" />
                  Monte Carlo 위험 시뮬레이션 분석 (고급 위험 평가)
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  조달청 실적 데이터 기반 5,000회 Monte Carlo 시뮬레이션 결과
                </p>
                
                {/* 주요 결과 테이블 */}
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-sm text-left text-slate-600">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th scope="col" className="px-4 py-3">항목</th>
                        <th scope="col" className="px-4 py-3">P10 (최적 10%)</th>
                        <th scope="col" className="px-4 py-3">P50 (중앙값)</th>
                        <th scope="col" className="px-4 py-3">P90 (최악 90%)</th>
                        <th scope="col" className="px-4 py-3">평균값</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white border-b border-slate-100">
                        <td className="px-4 py-3 font-medium text-slate-900">예상 공사기간</td>
                        <td className="px-4 py-3 text-green-600">{result.monteCarlo.p10.duration}개월</td>
                        <td className="px-4 py-3 font-semibold text-blue-600">{result.monteCarlo.p50.duration}개월</td>
                        <td className="px-4 py-3 text-red-600">{result.monteCarlo.p90.duration}개월</td>
                        <td className="px-4 py-3">{result.monteCarlo.mean.duration}개월</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-4 py-3 font-medium text-slate-900">예상 총공사비</td>
                        <td className="px-4 py-3 text-green-600">{result.monteCarlo.p10.cost}억 원</td>
                        <td className="px-4 py-3 font-semibold text-blue-600">{result.monteCarlo.p50.cost}억 원</td>
                        <td className="px-4 py-3 text-red-600">{result.monteCarlo.p90.cost}억 원</td>
                        <td className="px-4 py-3">{result.monteCarlo.mean.cost}억 원</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative mb-6">
                  {monteCarloImg ? (
                    <img src={monteCarloImg} alt="Monte Carlo Probability Distribution" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400">이미지 로드 실패</span>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-700 mb-3">민감도 분석 (가장 큰 영향을 미치는 요인)</h4>
                    <ul className="space-y-2 text-sm text-slate-600">
                      {result.monteCarlo.sensitivityAnalysis.map((factor, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-blue-500 font-bold">{idx + 1}위:</span>
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-700 mb-3">인사이트 및 제안</h4>
                    <ul className="space-y-2 text-sm text-slate-600">
                      {result.monteCarlo.insights.map((insight, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 3.10. 실무 예측 보조 기능 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-blue-600" />
                  실무 예측 보조 기능
                </h3>
                
                <div className="space-y-10">
                  {/* Parametric Estimating */}
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="text-lg">🏗️</span> Parametric Estimating (매개변수 견적)
                    </h4>
                    <div className="overflow-x-auto mb-4">
                      <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-xs text-slate-700 bg-slate-50 border-y border-slate-200">
                          <tr>
                            <th className="px-4 py-3">매개변수</th>
                            <th className="px-4 py-3">값</th>
                            <th className="px-4 py-3">단위 공사비(만원/㎡)</th>
                            <th className="px-4 py-3">총 공사비 영향</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.advancedFeatures.parametric.metrics.map((m, idx) => (
                            <tr key={idx} className="border-b border-slate-100">
                              <td className="px-4 py-3 font-medium text-slate-900">{m.parameter}</td>
                              <td className="px-4 py-3 text-slate-700">{m.value}</td>
                              <td className="px-4 py-3 text-slate-700">{m.unitCost}</td>
                              <td className="px-4 py-3 text-blue-600">{m.totalImpact}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex items-start gap-3">
                      <FileText className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700">{result.advancedFeatures.parametric.insight}</span>
                    </div>
                  </div>

                  {/* Cash Flow */}
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="text-lg">💰</span> Cash Flow 예측 (월별 현금 흐름)
                    </h4>
                    <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative mb-4">
                      {cashFlowImg ? (
                        <img src={cashFlowImg} alt="Cash Flow S-Curve" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-slate-400">이미지 로드 실패</span>
                      )}
                    </div>
                  </div>

                  {/* Tornado Chart */}
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="text-lg">📊</span> Tornado Chart (민감도 분석)
                    </h4>
                    <div className="aspect-[21/9] md:aspect-[3/1] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative mb-4">
                      {tornadoImg ? (
                        <img src={tornadoImg} alt="Tornado Chart" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-slate-400">이미지 로드 실패</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* EVM */}
                    <div>
                      <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <span className="text-lg">📈</span> EVM 시뮬레이션 (성과관리 예측)
                      </h4>
                      <div className="overflow-x-auto mb-4">
                        <table className="w-full text-sm text-left text-slate-600">
                          <thead className="text-xs text-slate-700 bg-slate-50 border-y border-slate-200">
                            <tr>
                              <th className="px-4 py-3">지표</th>
                              <th className="px-4 py-3">예측값</th>
                              <th className="px-4 py-3">의미</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.advancedFeatures.evm.metrics.map((m, idx) => (
                              <tr key={idx} className="border-b border-slate-100">
                                <td className="px-4 py-3 font-medium text-slate-900">{m.indicator}</td>
                                <td className="px-4 py-3 text-blue-600 font-semibold">{m.predictedValue}</td>
                                <td className="px-4 py-3 text-slate-700">{m.meaning}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-start gap-3">
                        <FileText className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{result.advancedFeatures.evm.insight}</span>
                      </div>
                    </div>

                    {/* CCI 물가보정 */}
                    <div>
                      <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <span className="text-lg">📌</span> CCI 물가보정
                      </h4>
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                          <span className="text-sm text-slate-500">최신 건설공사비지수(2020=100)</span>
                          <span className="font-semibold text-slate-900">{result.advancedFeatures.cci.currentCCI}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                          <span className="text-sm text-slate-500">조정 비율</span>
                          <span className="font-semibold text-orange-600">{result.advancedFeatures.cci.adjustmentRate}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-slate-900">최종 예상 공사비</span>
                          <span className="text-lg font-bold text-blue-700">{result.advancedFeatures.cci.adjustedTotalCost}</span>
                        </div>
                      </div>
                      <div className="mt-4 text-sm text-slate-600 flex items-start gap-2 bg-orange-50/50 p-3 rounded-lg border border-orange-100">
                        <AlertCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span>{result.advancedFeatures.cci.insight}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 4. BIM 기반 물량·공정 시각화 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <span className="text-xl">🏗️</span> BIM 기반 주요 자재 물량 및 공정 시각화
                  </h3>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative">
                    {bimImg ? (
                      <img src={bimImg} alt="BIM Visualization" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-slate-400">이미지 로드 실패</span>
                    )}
                  </div>
                </div>

                {/* 5. 날씨·불확실성 리스크 대시보드 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <span className="text-xl">🌦️</span> 국토부 기상조건 반영 불확실성 예측 대시보드
                  </h3>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative">
                    {weatherImg ? (
                      <img src={weatherImg} alt="Weather Risk Dashboard" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-slate-400">이미지 로드 실패</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* 6. 입찰 전략 및 리스크 대응 제안 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <span className="text-xl">💡</span> 입찰 전략 및 리스크 대응 제안
                  </h3>
                  <ul className="space-y-3">
                    {result.strategies.map((strategy, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-blue-500 mt-2.5"></span>
                        <span className="text-slate-700 leading-relaxed">{strategy}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 7. 더 정확한 예측을 위해 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <span className="text-xl">❓</span> 더 정확한 예측을 위해
                  </h3>
                  <ul className="space-y-3">
                    {result.additionalQuestions.map((q, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-slate-400 mt-2.5"></span>
                        <span className="text-slate-700 leading-relaxed">{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-center pt-8 pb-12">
                <button
                  onClick={resetForm}
                  className="px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors"
                >
                  새로운 프로젝트 예측하기
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}


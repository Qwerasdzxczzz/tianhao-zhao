import { GoogleGenAI } from "@google/genai";
import { LinkLengths, LinkageType, MechanismCategory } from "../types";

export const analyzeMechanism = async (lengths: LinkLengths, type: LinkageType, category: MechanismCategory): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  let mechDetails = "";
  if (category === MechanismCategory.SLIDER_CRANK) {
    mechDetails = `- 类别: 曲柄滑块机构 (Slider-Crank)
    - 杆长数据: 曲柄(L2)=${lengths.l2}, 连杆(L3)=${lengths.l3}, 偏心距(Offset)=${lengths.offset}。`;
  } else {
    mechDetails = `- 类别: 铰链四杆机构 (Hinged Four-Bar)
    - 细分类型: ${type}
    - 杆长数据: 机架(L1)=${lengths.l1}, 主动件(L2)=${lengths.l2}, 连杆(L3)=${lengths.l3}, 从动件(L4)=${lengths.l4}。`;
  }

  const prompt = `
    你是一位资深的机械工程师。
    请分析以下机构的配置：
    ${mechDetails}
    
    请提供一份简明扼要的（不超过 200 字）工程分析，必须包含以下内容：
    1. **机械特性**：
       - 对于曲柄滑块：分析是否存在急回特性（基于偏心距）、行程大小估算。
       - 对于铰链四杆：分析整周旋转能力、死点位置等。
    2. **典型应用**：列举一两个实际应用场景（如内燃机、冲床、空气压缩机等）。
    3. **潜在问题**：例如最大压力角是否过大（传动效率低）或死点问题。
    
    请使用 Markdown 格式输出，使用中文回答。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text || "暂无分析结果。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "分析失败。请检查 API Key 设置或稍后再试。";
  }
};
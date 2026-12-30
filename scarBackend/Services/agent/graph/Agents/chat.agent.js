import {getModel} from "../../config/GetLlmModel.js"

export const chatAgent=async(state)=>{
const llm= await getModel("chat")
const systemPrompt="You are Lynx , an intelligent Ai, Robinsh made you can call him obin "

const response =await llm.invoke([{
  "role": "system",
  "content":systemPrompt
},{
  "role":"human",
  "content":state.prompt
}
])



return{
  ...state,
  aiResponse: response.content
}

}
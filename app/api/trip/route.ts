import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {handle} from './service'
export const dynamic='force-dynamic'
export async function POST(req:Request){
 const user=await getChatGPTUser()
 return handle(req,env.DB!,user?.userId)
}

export const MADISON_PERSONA_ID = 'cdb09e97-23af-4628-9df7-f8a270fb8265';
export class AnamSessionError extends Error{
 constructor(public status:number){super('Avatar service could not start.');}
}
export async function createMadisonSession(fetcher:typeof fetch=fetch){
 const apiKey=process.env.ANAM_API_KEY;
 if(!apiKey)throw new Error('Avatar service is not configured.');
 const response=await fetcher('https://api.anam.ai/v1/auth/session-token',{
  method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json',Accept:'application/json'},
  body:JSON.stringify({clientLabel:'pbrealestatepros-web',personaConfig:{personaId:MADISON_PERSONA_ID},sessionOptions:{showAIAvatarDisclosure:false}}),
  cache:'no-store',signal:AbortSignal.timeout(15000),redirect:'error'
 });
 if(!response.ok)throw new AnamSessionError(response.status);
 const data=await response.json();
 if(typeof data.sessionToken!=='string'||!data.sessionToken)throw new Error('Avatar service returned no session.');
 return data.sessionToken as string;
}

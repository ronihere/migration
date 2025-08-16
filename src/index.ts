import GeminiService from "./Services/GeminiService";
import PineconeClient from "./Services/PineconeClient";
import Utils from "./Services/UtilService";
const Authtoken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzU1NDMyMDQxLCJpYXQiOjE3NTUzNDU2NDEsImp0aSI6IjA2NDEwODZjZTE0MjQ0ZTQ4Y2ZiOTFhN2RlZjRlNjA2IiwidXNlcl9pZCI6IjI2YjNjYmZlLTVjMTktNDQzMy04NGQzLTM4NDc2N2M0NDFjOSJ9.ykoyNHgQK__Phyw8fkNff9J-uj3Coc1Mb9HHry0VtTc'
const JobOrganisationName = 'Accounting Baba'
const fetchJobs = true

async function upsertResumeInPineCone(resumedata:{id: string , values: number[], metadata: any}[]){
    try {
        const results = await PineconeClient.upsertData({indexName:'migration-v-latest',data: resumedata});
        console.log('to be upserted', resumedata.length, resumedata, {results})
    } catch (error) {
        console.log(error)
    }
}

async function fetchJobsAndGenerateEmbeddings() {
    try {
        const response = await fetch('https://api.amaxa.elexis.ai/jobs/', {
            headers : {
                Authorization: Authtoken
            }
        })
        let jdList = []
        if(response.ok){
            const jobs: any = await response.json()
            console.log('Total Jobs fetched:::', jobs.length)
            for(let i=0;i<jobs.length;i++){
                const currentJob = jobs[i]
                // console.log('Waiting for 1 seconds for index:::', i)
                const embedding = await GeminiService.generateEmbedding(currentJob.job_description);
                // await new Promise((res)=> setTimeout(()=>{res('')},1000))
                // console.log('Done waiting for for 1 seconds for index :::', i)

                if(embedding){
                    jdList.push({
                        values:embedding || [] as any,
                        id: `job-${currentJob.id}`,
                        metadata: {
                                type: 'job',
                                job_id: `job-${currentJob.id}`,
                                job_title: currentJob.job_name,
                                company_name: JobOrganisationName,
                            }
                        
                    })
                }else {
                    console.log('Failed to create embedding for :::', jobs[i])
                }
                if(jdList.length===5){
                    await upsertResumeInPineCone(jdList)
                    console.log('resumedatalist length:::', jdList.length)
                    jdList=[]
                }
            }

            if(jdList.length){
                await upsertResumeInPineCone(jdList)
            }
        }
    } catch (error) {
        console.log('Job fetchingv error:::', error)
    }
}






async function fetchCandidatesResumeANdGenerateEmbeddings(){
    try {
        
    console.log("Started")
    const response = await fetch('https://api.amaxa.elexis.ai/candidates', {
        headers:{
            Authorization : Authtoken
        }
    })
    let resumedataList = []
    if(response.ok){
        const candidates:any = await response.json();
        console.log('Total resumes fetched:::', candidates.length)
       for(let i=0 ;i < candidates.length ; i++){
        const resumeText = await Utils.extractPdfText(candidates[i].resume)
        if(!resumeText){
            console.log("Unable to parse text from resume for candidate:", candidates[i]);
            continue
        }
        const embedding = await GeminiService.generateEmbedding(resumeText);
        console.log('Waiting for 10 seconds for index:::', i)
        await new Promise((res)=> setTimeout(()=>{res('')},10000))
        console.log('Done waiting for for 10 seconds for index :::', i)

        if(embedding){
            resumedataList.push({
                values:embedding || [] as any,
                id: `resume-${candidates[i].id}`,
                metadata: {
                        type: 'resume',
                        resume_id: candidates[i].id,
                        candidate_name: candidates[i].name,
                        candidate_email: candidates[i].email,
                    }
                
            })
        }else {
            console.log('Failed to create embedding for :::', candidates[i])
        }
        if(resumedataList.length===5){
            await upsertResumeInPineCone(resumedataList)
            console.log('resumedatalist length:::', resumedataList.length)
            resumedataList=[]
        }
       }
       if(resumedataList.length){
           await upsertResumeInPineCone(resumedataList)
       }
    }
} catch (error) {
    console.log('Candiates fetching error:::', error)
}
}
if(fetchJobs){
    fetchJobsAndGenerateEmbeddings()
}else {
    fetchCandidatesResumeANdGenerateEmbeddings()
}
  
  

/* TASK Break down 

1) get all the resumes , parse resume pdf to text via LLM , split and clear text
2) create embeddings for each one of them and store in Pinecone , each should be stored with id {resume-candidate.id} with some specfic metadata
*/

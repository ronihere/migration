import { Pinecone } from '@pinecone-database/pinecone';
const PINECONE_API_KEY = 'pcsk_4R87XD_Eu7hG8UFJc1s4uEHEtp1xDAku8o8q9vkYQxgQHE2uUq57QWZg6KbTUdAYNFW9wR'
class PineconeClient{
    private pineconeClientInstance: Pinecone
    constructor(){
        this.pineconeClientInstance = new Pinecone({
            apiKey: PINECONE_API_KEY
        });
    }

    async upsertData({indexName , data}:{indexName : string; data: any}){
        try {
            const existingIndexes = await this.pineconeClientInstance.listIndexes();
            const indexNameExists = existingIndexes.indexes?.some(index => index.name === indexName)
            if(!indexNameExists){
                await this.CreateIndex(indexName);
                
            }
            const results = await this.pineconeClientInstance.index(indexName).namespace('not-default-jobs').upsert(data)
            return results
        } catch (error) {
            console.log('Error in upsert Data:::', error)
        }
    }

    private async CreateIndex(indexName : string){
        try {
            await this.pineconeClientInstance.createIndex({
                name: indexName,
                vectorType: 'dense',
                dimension: 768,
                metric: 'cosine',
                spec: {
                  serverless: {
                    cloud: 'aws',
                    region: 'us-east-1'
                  }
                },
              });
              console.log("Index created")
        } catch (error) {
            
        }
       
    }

}

export default new PineconeClient();


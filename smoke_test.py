import boto3
from langchain_aws import BedrockEmbeddings, ChatBedrockConverse

from skill_scout.config import settings

session = boto3.Session(profile_name=settings.aws_profile, region_name=settings.aws_region)
who = session.client("sts").get_caller_identity()
print("OK  credentials:", who["Arn"])

emb = BedrockEmbeddings(model_id=settings.embed_model_id, region_name=settings.aws_region,
                        credentials_profile_name=settings.aws_profile)
print("OK  embeddings: vector length", len(emb.embed_query("hello")))

llm = ChatBedrockConverse(model=settings.chat_model_id, region_name=settings.aws_region,
                          credentials_profile_name=settings.aws_profile, max_tokens=20)
reply = llm.invoke("Reply with the single word OK.")
print("OK  chat:", reply.content, reply.usage_metadata)

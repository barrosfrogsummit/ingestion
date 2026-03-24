export default interface ISnsService {
  publishMessage(topicArn: string, message: string): Promise<void>;
}

export interface SendMessageOptions {
  /**
   * Delay em segundos para a entrega da mensagem (0–900).
   */
  delaySeconds?: number

  /**
   * GroupId para filas FIFO. Se não informado, geramos um padrão.
   */
  messageGroupId?: string

  /**
   * DeduplicationId para filas FIFO. Se não informado, usamos o id da mensagem.
   */
  deduplicationId?: string
}


export interface ISqsService {
  /**
   * Envia uma mensagem JSON para uma fila SQS.
   * Retorna o ID da mensagem gerado pela AWS.
   *
   * @param queueUrl URL completa da fila SQS
   * @param payload dados que serão serializados como JSON
   * @param options configurações opcionais (delay, FIFO metadata, etc.)
   */
  sendMessage<T>(
    queueUrl: string,
    payload: T,
    options?: SendMessageOptions,
  ): Promise<string | undefined>
}

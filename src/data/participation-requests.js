export const participationRequestStatus = Object.freeze({
    PENDING : "pending",
    REJECTED : "rejected",
});

export const participationRequests = [
    {id: 101, providerName: 'test', email: 'test@gmail.com', description: 'Un test', status : participationRequestStatus.PENDING, },
    {id: 102, providerName: 'test2', email: 'test2@gmail.com', description: 'Un deuxieme test', status: participationRequestStatus.PENDING}
]

export const participationRejections = [

]


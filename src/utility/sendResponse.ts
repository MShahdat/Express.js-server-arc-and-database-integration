import { type Response } from "express"

//& successfull response
export const successResponse = (res: Response, message: string, statusCode: number, data?: Object) => {
  const response = {
    success: true,
    message,
    statusCode,
    data
  }
  res.status(statusCode).json(response)
}


export const notFoundResponse = (res: Response) => {
  const response = {
    success: false,
    message: "not found",
    statusCode: 404,
  }
  res.status(404).json(response)
}


//& error response 
export const errorResponse = (res: Response, message: any, data: any) => {
  const response = {
    success: false,
    message: message,
    statusCode: 500,
    data: data
  }
  res.status(500).json(response)
}
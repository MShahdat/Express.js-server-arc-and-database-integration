import express, { type Application, type Request, type Response } from "express";
import { Pool, Result } from 'pg'
import config from "./config/env";
import { errorResponse, notFoundResponse, successResponse } from "./utility/sendResponse";


const app: Application = express()
const port = config.port


app.use(express.json()) // json format
app.use(express.text()) // text format
app.use(express.urlencoded({ extended: true })) //encoded 

const pool = new Pool({
  connectionString: config.connectionString as string
})


const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(30),
        email VARCHAR(30) UNIQUE NOT NULL,
        password VARCHAR(20) NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        age INT,
        create_at TIMESTAMP DEFAULT NOW(),
        update_at TIMESTAMP DEFAULT NOW()
      )
    `)
    console.log('Database connected successfully!')
  } catch (error) {
    console.log(error)
  }
}
initDB()


//& GET ROOT DIRECTORY
app.get('/', (req: Request, res: Response) => {
  console.log(req.body)
  // res.send('hello express')
  res.status(200).json({
    "message": "Express.js Server Architecture and Database Integration",
    "authon": "Shahdat Hossain"
  })
})


//& POST METHOD()
app.post('/api/users', async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const keys = Object.keys(body)
    const values = Object.values(body)

    const col = keys.join(", ")
    const placeholder = keys.map((_, idx) => `$${idx + 1}`).join(", ")
    console.log(col, placeholder)

    const result = await pool.query(
      `
        INSERT INTO users (${col}) VALUES (${placeholder})
        RETURNING *
    `, values);

    return successResponse(res, 'User created successfully', 201, result.rows[0])
  }
  catch (error: any) {
    return errorResponse(res, error.message, error)
  }
})


//& GET ALL USERS
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
        SELECT * FROM users
    `);

    // console.log(result.rows)

    return successResponse(res, 'Users retrive sucessfully!', 200, result.rows)
  }
  catch (error: any) {
    return errorResponse(res, error.message, error)
  }
})


//& GET SINGLE USER
app.get('/api/users/:id', async (req: Request, res: Response) => {
  const id = Number((req.params).id)
  // console.log(typeof id, id)

  try {
    const result = await pool.query(`
      SELECT * FROM users WHERE id = $1  
    `, [id]);

    if (result.rows.length === 0) {
      return notFoundResponse(res)
    }
    return successResponse(res, 'User retrive sucessfully!', 200, result.rows)
  } 
  catch (error: any) {
    return errorResponse(res, error.message, error)
  }
})


//& PUT METHOD
app.put('/api/users/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)
  const { name, password, age, is_active } = req.body
  //  console.log(name, password, age, is_active)

  try {
    const result = await pool.query(`
    UPDATE users 
    SET name = COALESCE($1, name), 
    password = COALESCE($2, password), 
    age = COALESCE($3, age), 
    is_active = COALESCE($4, is_active),
    update_at = NOW()
    WHERE id = $5
    RETURNING *
  `, [name, password, age, is_active, id])

    if (result.rows.length === 0) {
      return notFoundResponse(res)
    }
   return successResponse(res, 'User update successfully!', 200, result.rows)
  } 
  catch (error: any) {
    return errorResponse(res, error.message, error)
  }
})


//& DELETE METHOD
app.delete('/api/users/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)
  // console.log(id)

  try {
    const result = await pool.query(`
      DELETE FROM users
      WHERE id = $1
  `, [id])

    if (result.rowCount === 0) {
      return notFoundResponse(res)
    }
    return successResponse(res, 'User deleted successfully', 200)

  } catch (error: any) {
    return errorResponse(res, error.message, error)
  }
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

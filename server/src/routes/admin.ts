import { Router } from 'express'
import { requireAuth } from '../auth.ts'
import * as repo from '../repo.ts'
import {
  contactSchema,
  experienceSchema,
  orderSchema,
  profileSchema,
  projectInputSchema,
  skillsSchema,
  themeSchema,
} from '../schemas.ts'
import { imageUpload } from '../uploads.ts'

/** Everything here needs a logged-in admin. */
export const adminRouter = Router()
adminRouter.use(requireAuth)

adminRouter.put('/profile', (req, res) => {
  res.json(repo.setSetting('profile', profileSchema.parse(req.body)))
})

adminRouter.put('/contact', (req, res) => {
  res.json(repo.setSetting('contact', contactSchema.parse(req.body)))
})

adminRouter.put('/theme', (req, res) => {
  res.json(repo.setSetting('theme', themeSchema.parse(req.body)))
})

adminRouter.put('/experience', (req, res) => {
  res.json(repo.replaceExperience(experienceSchema.parse(req.body)))
})

adminRouter.put('/skills', (req, res) => {
  res.json(repo.replaceSkills(skillsSchema.parse(req.body)))
})

adminRouter.post('/projects', (req, res) => {
  const input = projectInputSchema.parse(req.body)
  if (repo.slugTaken(input.slug)) {
    res
      .status(409)
      .json({ error: `Another project already uses the URL "${input.slug}"` })
    return
  }
  res.status(201).json(repo.createProject(input))
})

// Registered before /projects/:id so "order" isn't read as an id.
adminRouter.put('/projects/order', (req, res) => {
  const { ids } = orderSchema.parse(req.body)
  if (!repo.reorderProjects(ids)) {
    res
      .status(400)
      .json({ error: 'The order must list every project exactly once' })
    return
  }
  res.json(repo.listProjects())
})

adminRouter.put('/projects/:id', (req, res) => {
  const id = Number(req.params.id)
  const input = projectInputSchema.parse(req.body)
  if (repo.slugTaken(input.slug, id)) {
    res
      .status(409)
      .json({ error: `Another project already uses the URL "${input.slug}"` })
    return
  }
  const project = repo.updateProject(id, input)
  if (!project) {
    res.status(404).json({ error: 'Project not found' })
    return
  }
  res.json(project)
})

adminRouter.delete('/projects/:id', (req, res) => {
  if (!repo.deleteProject(Number(req.params.id))) {
    res.status(404).json({ error: 'Project not found' })
    return
  }
  res.status(204).end()
})

adminRouter.post('/uploads', imageUpload, (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file received' })
    return
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` })
})

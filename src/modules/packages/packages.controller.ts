import type { Request, Response } from 'express';
import packageService from "./packages.service.ts";


// GET /api/v1/packages (Frontend : Catering Packages Page)
const getAllPackages = async(req: Request, res: Response) => {
    const packages = await packageService.loadAllPackages(String(req.query.search ?? ""));
    res.send({
        data: packages
    })
}

// GET /api/v1/packages/featured (Frontend : Home Page)
const getFeaturedPackages = async (req: Request, res: Response) => {
  const packages = await packageService.loadFeaturedPackages();

  res.status(200).send({
    data: packages,
  });
};

// GET /api/v1/packages/:id
const getPackageById = async (req: Request, res: Response) => {
  const data = await packageService.loadPackageById(String(req.params.id));
  if (!data) return void res.status(404).send({ message: "Package not found" });
  res.send({ data });
};

export default {
    getPackageById,
    getAllPackages,
    getFeaturedPackages
}
import type { Request, Response } from 'express';
import packageService from "./packages.service.ts";


// GET /api/v1/packages (Frontend : Catering Packages Page)
const getAllPackages = async(req: Request, res: Response) => {
    const packages = await packageService.loadAllPackages();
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

export default {
    getAllPackages,
    getFeaturedPackages
}
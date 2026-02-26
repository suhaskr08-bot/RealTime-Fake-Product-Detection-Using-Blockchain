const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProductAuthentication", function () {
    let productAuth;
    let owner;
    let manufacturer1;
    let manufacturer2;
    let consumer;

    beforeEach(async function () {
        // Get signers
        [owner, manufacturer1, manufacturer2, consumer] = await ethers.getSigners();

        // Deploy contract
        const ProductAuthentication = await ethers.getContractFactory("ProductAuthentication");
        productAuth = await ProductAuthentication.deploy();
        await productAuth.deployed();
    });

    describe("Deployment", function () {
        it("Should set the correct owner", async function () {
            expect(await productAuth.owner()).to.equal(owner.address);
        });
    });

    describe("Manufacturer Management", function () {
        it("Should allow owner to register a manufacturer", async function () {
            await expect(productAuth.registerManufacturer(manufacturer1.address, "Acme Corp"))
                .to.emit(productAuth, "ManufacturerRegistered");

            const isAuthorized = await productAuth.isManufacturerAuthorized(manufacturer1.address);
            expect(isAuthorized).to.equal(true);
        });

        it("Should not allow non-owner to register a manufacturer", async function () {
            await expect(
                productAuth.connect(manufacturer1).registerManufacturer(manufacturer2.address, "XYZ Inc")
            ).to.be.revertedWith("Only contract owner can perform this action");
        });

        it("Should allow owner to revoke manufacturer authorization", async function () {
            await productAuth.registerManufacturer(manufacturer1.address, "Acme Corp");
            await productAuth.revokeManufacturer(manufacturer1.address);

            const isAuthorized = await productAuth.isManufacturerAuthorized(manufacturer1.address);
            expect(isAuthorized).to.equal(false);
        });

        it("Should reject empty manufacturer name", async function () {
            await expect(
                productAuth.registerManufacturer(manufacturer1.address, "")
            ).to.be.revertedWith("Manufacturer name cannot be empty");
        });

        it("Should reject zero address for manufacturer", async function () {
            await expect(
                productAuth.registerManufacturer(ethers.constants.AddressZero, "Acme Corp")
            ).to.be.revertedWith("Invalid manufacturer address");
        });
    });

    describe("Product Registration", function () {
        beforeEach(async function () {
            // Register manufacturer before each test
            await productAuth.registerManufacturer(manufacturer1.address, "Acme Corp");
        });

        it("Should allow authorized manufacturer to register a product", async function () {
            const productId = "PROD123";
            const name = "Smartphone X";
            const description = "Latest model smartphone";

            await expect(
                productAuth.connect(manufacturer1).registerProduct(productId, name, description)
            )
                .to.emit(productAuth, "ProductRegistered");

            const product = await productAuth.getProduct(productId);
            expect(product.exists).to.equal(true);
            expect(product.productId).to.equal(productId);
            expect(product.name).to.equal(name);
            expect(product.description).to.equal(description);
            expect(product.manufacturer).to.equal(manufacturer1.address);
        });

        it("Should not allow unauthorized address to register a product", async function () {
            await expect(
                productAuth.connect(manufacturer2).registerProduct("PROD123", "Product", "Description")
            ).to.be.revertedWith("Only authorized manufacturers can perform this action");
        });

        it("Should prevent duplicate product IDs", async function () {
            const productId = "PROD123";
            await productAuth.connect(manufacturer1).registerProduct(productId, "Product 1", "Desc 1");

            await expect(
                productAuth.connect(manufacturer1).registerProduct(productId, "Product 2", "Desc 2")
            ).to.be.revertedWith("Product already exists");
        });

        it("Should reject empty product ID", async function () {
            await expect(
                productAuth.connect(manufacturer1).registerProduct("", "Product", "Description")
            ).to.be.revertedWith("Product ID cannot be empty");
        });

        it("Should reject empty product name", async function () {
            await expect(
                productAuth.connect(manufacturer1).registerProduct("PROD123", "", "Description")
            ).to.be.revertedWith("Product name cannot be empty");
        });

        it("Should not allow revoked manufacturer to register products", async function () {
            await productAuth.revokeManufacturer(manufacturer1.address);

            await expect(
                productAuth.connect(manufacturer1).registerProduct("PROD123", "Product", "Description")
            ).to.be.revertedWith("Only authorized manufacturers can perform this action");
        });
    });

    describe("Product Verification", function () {
        beforeEach(async function () {
            await productAuth.registerManufacturer(manufacturer1.address, "Acme Corp");
            await productAuth.connect(manufacturer1).registerProduct("PROD123", "Smartphone X", "Latest model");
        });

        it("Should verify an authentic product", async function () {
            const result = await productAuth.getProduct("PROD123");

            expect(result.exists).to.equal(true);
            expect(result.productId).to.equal("PROD123");
            expect(result.name).to.equal("Smartphone X");
            expect(result.description).to.equal("Latest model");
            expect(result.manufacturer).to.equal(manufacturer1.address);
            expect(result.manufacturerName).to.equal("Acme Corp");
        });

        it("Should emit ProductVerified event when verifying", async function () {
            await expect(productAuth.connect(consumer).verifyProduct("PROD123"))
                .to.emit(productAuth, "ProductVerified");
        });

        it("Should return false for non-existent product", async function () {
            const result = await productAuth.getProduct("FAKE999");

            expect(result.exists).to.equal(false);
            expect(result.productId).to.equal("");
            expect(result.name).to.equal("");
        });

        it("Should allow anyone to verify products", async function () {
            // Consumer can verify
            const result1 = await productAuth.connect(consumer).getProduct("PROD123");
            expect(result1.exists).to.equal(true);

            // Another manufacturer can verify
            const result2 = await productAuth.connect(manufacturer2).getProduct("PROD123");
            expect(result2.exists).to.equal(true);
        });
    });

    describe("Manufacturer Queries", function () {
        it("Should return manufacturer details", async function () {
            await productAuth.registerManufacturer(manufacturer1.address, "Acme Corp");

            const mfr = await productAuth.getManufacturer(manufacturer1.address);
            expect(mfr.manufacturerAddress).to.equal(manufacturer1.address);
            expect(mfr.name).to.equal("Acme Corp");
            expect(mfr.isAuthorized).to.equal(true);
        });

        it("Should return empty data for unregistered manufacturer", async function () {
            const mfr = await productAuth.getManufacturer(manufacturer2.address);
            expect(mfr.name).to.equal("");
            expect(mfr.isAuthorized).to.equal(false);
        });
    });

    // Helper function to get current block timestamp
    async function getBlockTimestamp() {
        const blockNumber = await ethers.provider.getBlockNumber();
        const block = await ethers.provider.getBlock(blockNumber);
        return block.timestamp;
    }
});

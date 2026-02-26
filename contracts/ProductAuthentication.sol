// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ProductAuthentication
 * @dev Smart contract for product authentication and anti-counterfeiting
 * @notice This contract allows manufacturers to register products and consumers to verify authenticity
 */
contract ProductAuthentication {
    
    // Product structure
    struct Product {
        string productId;
        string name;
        string description;
        address manufacturer;
        uint256 timestamp;
        bool exists;
    }
    
    // Manufacturer structure
    struct Manufacturer {
        address manufacturerAddress;
        string name;
        bool isAuthorized;
        uint256 registrationTime;
    }
    
    // Owner of the contract
    address public owner;
    
    // Mappings
    mapping(string => Product) public products;
    mapping(address => Manufacturer) public manufacturers;
    
    // Events
    event ManufacturerRegistered(address indexed manufacturerAddress, string name, uint256 timestamp);
    event ProductRegistered(string indexed productId, string name, address indexed manufacturer, uint256 timestamp);
    event ProductVerified(string indexed productId, address indexed verifier, uint256 timestamp);
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner can perform this action");
        _;
    }
    
    modifier onlyAuthorizedManufacturer() {
        require(manufacturers[msg.sender].isAuthorized, "Only authorized manufacturers can perform this action");
        _;
    }
    
    modifier productNotExists(string memory _productId) {
        require(!products[_productId].exists, "Product already exists");
        _;
    }
    
    modifier productExists(string memory _productId) {
        require(products[_productId].exists, "Product does not exist");
        _;
    }
    
    /**
     * @dev Constructor sets the contract deployer as owner
     */
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Register a new manufacturer (only owner can do this)
     * @param _manufacturerAddress Address of the manufacturer
     * @param _name Name of the manufacturer
     */
    function registerManufacturer(address _manufacturerAddress, string memory _name) public onlyOwner {
        require(_manufacturerAddress != address(0), "Invalid manufacturer address");
        require(bytes(_name).length > 0, "Manufacturer name cannot be empty");
        
        manufacturers[_manufacturerAddress] = Manufacturer({
            manufacturerAddress: _manufacturerAddress,
            name: _name,
            isAuthorized: true,
            registrationTime: block.timestamp
        });
        
        emit ManufacturerRegistered(_manufacturerAddress, _name, block.timestamp);
    }
    
    /**
     * @dev Revoke manufacturer authorization
     * @param _manufacturerAddress Address of the manufacturer to revoke
     */
    function revokeManufacturer(address _manufacturerAddress) public onlyOwner {
        require(manufacturers[_manufacturerAddress].isAuthorized, "Manufacturer not authorized");
        manufacturers[_manufacturerAddress].isAuthorized = false;
    }
    
    /**
     * @dev Register a new product (only authorized manufacturers)
     * @param _productId Unique product identifier
     * @param _name Product name
     * @param _description Product description
     */
    function registerProduct(
        string memory _productId,
        string memory _name,
        string memory _description
    ) public onlyAuthorizedManufacturer productNotExists(_productId) {
        require(bytes(_productId).length > 0, "Product ID cannot be empty");
        require(bytes(_name).length > 0, "Product name cannot be empty");
        
        products[_productId] = Product({
            productId: _productId,
            name: _name,
            description: _description,
            manufacturer: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });
        
        emit ProductRegistered(_productId, _name, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Verify product authenticity
     * @param _productId Product ID to verify
     * @return exists Whether the product exists
     * @return productId The product ID
     * @return name Product name
     * @return description Product description
     * @return manufacturer Manufacturer address
     * @return manufacturerName Manufacturer name
     * @return timestamp Registration timestamp
     */
    function verifyProduct(string memory _productId) public returns (
        bool exists,
        string memory productId,
        string memory name,
        string memory description,
        address manufacturer,
        string memory manufacturerName,
        uint256 timestamp
    ) {
        Product memory product = products[_productId];
        
        if (product.exists) {
            emit ProductVerified(_productId, msg.sender, block.timestamp);
            return (
                true,
                product.productId,
                product.name,
                product.description,
                product.manufacturer,
                manufacturers[product.manufacturer].name,
                product.timestamp
            );
        } else {
            return (false, "", "", "", address(0), "", 0);
        }
    }
    
    /**
     * @dev Get product details (view function - no gas cost)
     * @param _productId Product ID to query
     * @return exists Whether the product exists
     * @return productId The product ID
     * @return name Product name
     * @return description Product description
     * @return manufacturer Manufacturer address
     * @return manufacturerName Manufacturer name
     * @return timestamp Registration timestamp
     */
    function getProduct(string memory _productId) public view returns (
        bool exists,
        string memory productId,
        string memory name,
        string memory description,
        address manufacturer,
        string memory manufacturerName,
        uint256 timestamp
    ) {
        Product memory product = products[_productId];
        
        if (product.exists) {
            return (
                true,
                product.productId,
                product.name,
                product.description,
                product.manufacturer,
                manufacturers[product.manufacturer].name,
                product.timestamp
            );
        } else {
            return (false, "", "", "", address(0), "", 0);
        }
    }
    
    /**
     * @dev Check if manufacturer is authorized
     * @param _manufacturerAddress Address to check
     * @return bool Whether the manufacturer is authorized
     */
    function isManufacturerAuthorized(address _manufacturerAddress) public view returns (bool) {
        return manufacturers[_manufacturerAddress].isAuthorized;
    }
    
    /**
     * @dev Get manufacturer details
     * @param _manufacturerAddress Address of the manufacturer
     * @return manufacturerAddress Address of the manufacturer
     * @return name Manufacturer name
     * @return isAuthorized Authorization status
     * @return registrationTime Registration timestamp
     */
    function getManufacturer(address _manufacturerAddress) public view returns (
        address manufacturerAddress,
        string memory name,
        bool isAuthorized,
        uint256 registrationTime
    ) {
        Manufacturer memory mfr = manufacturers[_manufacturerAddress];
        return (
            mfr.manufacturerAddress,
            mfr.name,
            mfr.isAuthorized,
            mfr.registrationTime
        );
    }
}

const products = [
    { id: 1, 
        name: "Armchair, Djurmo gray-white", 
        model3d: "Products/3D_model/Armchair, Djurmo gray-white.glb",
        qrCode: "",
        price: 39900, 
        mainImage: "Products/Images/Armchair, Djurmo gray-white 1.avif",
        images: [
            "Products/Images/Armchair, Djurmo gray-white 1.avif",
            "Products/Images/Armchair, Djurmo gray-white 2.avif",
	        "Products/Images/Armchair, Djurmo gray-white 3.avif",
            "Products/Images/Armchair, Djurmo gray-white 4.avif",
            "Products/Images/Armchair, Djurmo gray-white 5.avif",
            "Products/Images/Armchair, Djurmo gray-white D.avif"
        ],
        category: "Living room",
        collection: "Silent Canvas", 
        stock: 5,
       dimensions: `Width: 29 7/8 "
Depth: 28 3/8 "
Height: 26 3/4 "
Height under furniture: 5 7/8 "
Seat width: 25 5/8 "
Seat depth: 22 7/8 "
Seat height: 15 3/4 "`,
        dimensionImage: "Products/Images/Armchair, Djurmo gray-white D.avif",
        description: `A tribute to modern Scandinavian design. This armchair has a stylish expression that is also generous. Legs in solid oak, soft enveloping shapes and teddy-like upholstery make it feel warm and cozy.
Material
Total composition:
100 % polyester
Fabric:
75 % cotton, 25 % polyester (100% recycled)
Seat frame:
Plywood, Solid wood, Fiberboard
Comfort filling:
100% polyester (min. 70% recycled), High resilient polyurethane foam (cold foam).
Back frame:
Steel
Comfort filling:
100% polyester (min. 70% recycled), High resilient polyurethane foam (cold foam)., Polyurethane foam 2.0 lb/cu.ft.
Leg:
Solid oak
Care
Frame, non-removable cover
Vacuum clean.
Wipe clean with a damp cloth.`
    },

    { id: 2, 
        name: "3-seat sofa, Djurmo gray-white", 
        model3d: "Products/3D_model/3-seat sofa, Djurmo gray-white.glb",
        qrCode: "",
        price: 169900, 
        mainImage: "Products/Images/3-seat sofa, Djurmo gray-white 1.avif",
        images: [
            "Products/Images/3-seat sofa, Djurmo gray-white 1.avif",
            "Products/Images/3-seat sofa, Djurmo gray-white 2.avif",
	        "Products/Images/3-seat sofa, Djurmo gray-white 3.avif",
            "Products/Images/3-seat sofa, Djurmo gray-white D.avif"
        ],
        category: "Living room",
        collection: "Silent Canvas", 
        stock: 5,
       dimensions: `Armrest width: 12 5/8 "
Depth: 39 "
Height: 27 1/2 "
Seat depth: 25 1/4 "
Seat height: 15 3/4 "
Seat width: 70 1/2 "
Width: 95 5/8 "`,
        dimensionImage: "Products/Images/3-seat sofa, Djurmo gray-white D.avif",
        description: `Long-lasting quality, tactile materials and comfort with geometric shapes and well-balanced proportions – this sofa has it all! Sit back and enjoy a sofa that will be the natural centerpiece of any room.
Material
Fabric:
75 % cotton, 25 % polyester (100% recycled)
Frame:
High resilient polyurethane foam (cold foam)., Particleboard, Solid wood, Plywood, Polyurethane foam 2.2 lb/cu.ft., Fiberboard
Pocket spring unit:
Steel
Clip:
Polypropylene`
    },

    { id: 3, 
        name: "Table, oak veneer-oak veneer", 
        price: 999.99,
        model3d: "Products/3D_model/Table, oak veneer-oak veneer (8).glb",
        qrCode: "Products/QR_code/Table, oak veneer-oak veneer (8).png",
        mainImage: "Products/Images/Table, oak veneer-oak veneer 1.jpg",
        images: [
            "Products/Images/Table, oak veneer-oak veneer 1.jpg",
            "Products/Images/Table, oak veneer-oak veneer 2.avif",
            "Products/Images/Table, oak veneer-oak veneer 3.avif",
            "Products/Images/Table, oak veneer-oak veneer 4.avif" ,
            "Products/Images/Table, oak veneer-oak veneer 5.avif",
            "Products/Images/Table, oak veneer-oak veneer D.avif"
        ],
        category: "Dining room",
        collection: "Silent Canvas",
        stock: 2,
        dimensions: `Length: 90 1/2 "
Width: 35 3/8 "
Height: 29 1/2 "`,
        dimensionImage: "Products/Images/Table, oak veneer-oak veneer D.avif",
        description: `This oval dining table combines elegance, durability and easy assembly. Made of high-quality oak veneer with clear acrylic lacquer for a stunning, long-lasting centerpiece that caters to any dining space.
Material
Tabletop
Particleboard, Layer-glued wood veneer, Honeycomb structure paper filling (100% recycled), Oak veneer, Oak veneer, Clear acrylic lacquer, Oak veneer, Clear acrylic lacquer, Fiberboard, Oak veneer, Clear acrylic lacquer

Leg
Solid wood, Oak veneer, Clear acrylic lacquer

Care
Tabletop/leg
Wipe clean using a damp cloth and a mild cleaner.

Wipe dry with a clean cloth.

Table
For increased stability, re-tighten the screws about two weeks after assembly and when necessary.`
    },

    { id: 4, 
        name: "Cabinet with sliding doors, rattan-pine", 
        model3d: "Products/3D_model/Cabinet with sliding doors, rattan-pine.glb",
        qrCode: "",
        price: 39900, 
        mainImage: "Products/Images/Cabinet with sliding doors, rattan-pine 1.avif",
        images: [
            "Products/Images/Cabinet with sliding doors, rattan-pine 1.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 2.avif",
	        "Products/Images/Cabinet with sliding doors, rattan-pine 3.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 4.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 5.avif"
        ],
        category: "Living room",
        collection: "Terra & Tides", 
        stock: 5,
        dimensions: `Width: 49 1/4 "
Depth: 18 1/2 "
Height: 43 1/4 "
Max load/shelf: 66 lb`,
        dimensionImage: "",
        description: `A stylish tribute to Scandinavian design. STOCKHOLM 2025 rattan cabinet has a beautiful finish that brings a natural beauty to any space – and the brass handles add that extra touch of elegance.

Material
Leg/ Frame/ Bottom panel/ Fixed shelf:
Solid pine, Clear acrylic lacquer
Wickerpart:
Rattan, Clear acrylic lacquer
Care
Wipe clean with a damp cloth.

Wipe dry with a clean cloth.

Rattan: If placed close to a radiator or other source of heat, the material can dry out and deteriorate.

Rattan is happiest in dry, cool environments with an constant temperature.

Check regularly that all assembly fastenings/screws are properly tightened and retighten them when necessary.

The doors slide more easily if you apply a layer of paraffin wax or rub an unscented white candle against the groove's surfaces. If using a tealight – ensure that the scent does not attract insects.        `
    },

    { id: 5, 
        name: "Table lamp, yellow-textile", 
        model3d: "Products/3D_model/Table lamp, yellow-textile.glb",
        qrCode: "",
        price: 79.99, 
        mainImage: "Products/Images/Table lamp, yellow-textile 1.avif",
        images: [
            "Products/Images/Table lamp, yellow-textile 1.avif",
            "Products/Images/Table lamp, yellow-textile 2.avif",
	        "Products/Images/Table lamp, yellow-textile 3.avif",
            "Products/Images/Table lamp, yellow-textile 4.avif",
            "Products/Images/Table lamp, yellow-textile 5.avif"
        ],
        category: "Chandelier",
        collection: "Terra & Tides", 
        stock: 5,
        dimensions: `Cord length: 8 ' 2 "
Diameter: 13 "
Power: 16 W
Total height: 14 "`,
        dimensionImage: "",
        description: `Light bulb sold separately. IKEA recommends LED bulb E26 globe opal white.

Special waste handling may be required. Please contact your local authorities for more information.`
    },

    { id: 6, 
        name: "Chair, oak-rattan", 
        model3d: "Products/3D_model/Chair, oak-rattan.glb",
        qrCode: "",
        price: 39900, 
        mainImage: "Products/Images/Chair, oak-rattan 1.jpg",
        images: [
            "Products/Images/Chair, oak-rattan 1.jpg",
            "Products/Images/Chair, oak-rattan 2.avif",
	        "Products/Images/Chair, oak-rattan 3.avif",
            "Products/Images/Chair, oak-rattan D.avif"
        ],
        category: "Dining room",
        collection: "Terra & Tides", 
        stock: 5,
        options: {
            Seats: ["4 Seats", "6 Seats", "8 Seats"]
        },
        dimensions: `Depth: 17 3/4 "
Height: 31 1/2 "
Seat depth: 16 7/8 "
Seat height: 18 1/2 "
Seat width: 16 1/2 "
Tested for: 243 lb
Width: 18 1/2 "`,
        dimensionImage: "Products/Images/Chair, oak-rattan D.avif",
        description: `Timeless elegance featuring a solid oak frame, genuine grain leather seat, and natural rattan backrest – combining premium materials with thoughtful design for unmatched quality and longevity.

Recommended for indoor use only.`

    },

    { id: 7, 
        name: "Mirror, oak veneer", 
        model3d: "Products/3D_model/Mirror, oak veneer.glb",
        qrCode: "",
        price: 39900, 
        mainImage: "Products/Images/Mirror, oak veneer 1.avif",
        images: [
            "Products/Images/Mirror, oak veneer 1.avif",
            "Products/Images/Mirror, oak veneer 2.avif",
	        "Products/Images/Mirror, oak veneer 3.avif",
            "Products/Images/Mirror, oak veneer 4.avif"
        ],
        category: "Mirrors",
        collection: "The Ethereal Nomad", 
        stock: 5,
        dimensions: `Height: 35 3/8 "
Width: 35 3/8 "`,
        dimensionImage: "",
        description: `Elegant square mirror with visible brass-colored fittings and a clean-lined frame in oak veneer. Easy to place and makes the room feel both brighter and more spacious in a flash.`

    },

    { id: 8, 
        name: "Coffee table, oak veneer glass", 
        model3d: "Products/3D_model/Coffee table, oak veneer glass.glb",
        qrCode: "",
        price: 299.99, 
        mainImage: "Products/Images/Coffee table oak veneer glass 1.jpg",
        images: [
            "Products/Images/Coffee table oak veneer glass 1.jpg",
            "Products/Images/Coffee table oak veneer glass 2.avif",
	        "Products/Images/Coffee table oak veneer glass 3.avif",
            "Products/Images/Coffee table oak veneer glass 4.avif",
            "Products/Images/Coffee table oak veneer glass 5.avif",
            "Products/Images/Coffee table oak veneer glass D.avif"
        ],
        category: "Living room",
        collection: "The Ethereal Nomad", 
        stock: 5,
        dimensions: `Diameter: 38 1/4 "
Height: 15 "
Max. load: 33 lb`,
        dimensionImage: "Products/Images/Coffee table oak veneer glass D.avif",
        description: `A tribute to modern Scandinavian design. This large round glass table has a natural yet elegant look, with every detail carefully crafted. A striking centerpiece with a light and airy shape!`
    }
];
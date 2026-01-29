const PONTUSX_ADDRESSES = require('./pontusxAddresses.json')

module.exports = {
  whitelists: {
    'nft.owner': [],
    'datatokens.address': []
  },
  featured: [
    /*
    {
      title: 'FBK datasets',
      assets: [
        'did:op:3091fdcf83a05784416e585e4e45ea24afaf8c925a891921a3949acd98426f65', // no leaves devnet
        'did:op:d9f3a67cfa7df4f70f656f9ae2cacabba9aa23ae5e67040d9b8bbd86283b1766' // orchard testnet
      ]
    },
    {
      title: 'UdL datasets',
      assets: [
        'did:op:60d977086cc8e499b996c3a50e1f2f57c023e25b77db58b394beb70b10fdfd21', // udl1
        'did:op:42bac83af0e801f25ccaa3cffe8db3afa1bff9a94be9c12388b95feb641dc5a6', // udl2
        'did:op:c898901a7133b6ec92e871d9d692073d18effb0f4d5fe955d3f8f0a7b9f8b962', // udl3
        'did:op:ffa62c4e6306d24c68d3a0f0825804045abb91f27a12f5452403cf6b804ca519', // udl4
        'did:op:80d669824854177e42fe4e23f42ba5f7e9823d8ac6f9f224fec157e25d5f04da' // udl5
      ]
    },
    {
      title: 'PSNC datasets',
      assets: [
        'did:op:057411e4548ef2f631235576ed3aab4640d9c5a13ef4476b8dab3a5e91dd7770', // psnc1
        'did:op:ec4615c12418119243fb6f5cb86de606adffd9f8bc8493cc35219887657e6e0d', // psnc2
        'did:op:cb36d39fef6396d29c6f15abf40440977db7f9b46714984c264b8aba2c62a4ef', // psnc3
        'did:op:2c080b28c3fdca2d563bfcd93e7c001931489bcb08632e8f8f0d2f23224d0d85' // psnc4
      ]
    }
  */
  ],
  verifiedAddresses: PONTUSX_ADDRESSES
}
